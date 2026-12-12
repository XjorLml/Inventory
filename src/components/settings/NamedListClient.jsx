"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { createSupabaseClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormDialog } from "@/components/ui/FormDialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useDialogState } from "@/hooks/useDialogState";
import PageHeader from "@/components/patterns/PageHeader";
import EmptyState from "@/components/patterns/EmptyState";
import FloatingAction from "@/components/patterns/FloatingAction";
import { notify } from "@/lib/notify";

const capitalise = (word) => word.charAt(0).toUpperCase() + word.slice(1);

/**
 * A list of named things in one Supabase table (categories, units): add,
 * rename and delete. CategoriesClient and UnitsClient configure it.
 *
 * titleAs: the heading level of the list title (h1 on its own page, lower
 * when embedded in Settings, where the title is also smaller).
 */
export default function NamedListClient({
  items,
  table,
  title,
  noun,
  plural,
  icon: Icon,
  placeholder,
  emptyDescription,
  titleAs = "h1",
}) {
  const supabase = createSupabaseClient();
  const router = useRouter();
  const [name, setName] = useState("");
  const nameId = useId();
  const Noun = capitalise(noun);
  const {
    formOpen,
    editing,
    deleteOpen,
    deleteTarget,
    openAdd,
    openEdit,
    openDelete,
    closeForm,
    closeDelete,
  } = useDialogState();

  const handleAdd = () => {
    setName("");
    openAdd();
  };

  const handleEdit = (item) => {
    setName(item.name);
    openEdit(item);
  };

  const handleSubmit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      notify.error("Name cannot be empty");
      return;
    }

    const payload = { name: trimmed };
    if (!editing) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        notify.error("Not authenticated");
        return;
      }
      payload.user_id = user.id;
    }

    const { error } = editing
      ? await supabase.from(table).update({ name: trimmed }).eq("id", editing.id)
      : await supabase.from(table).insert(payload);

    if (error) {
      notify.error("Operation failed");
      return;
    }

    notify.success(editing ? `${Noun} updated` : `${Noun} added`);
    closeForm();
    setName("");
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const { id, name: targetName } = deleteTarget;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) {
      notify.error(`Failed to delete "${targetName}"`);
      return;
    }
    notify.success(`${Noun} deleted`);
    closeDelete();
    router.refresh();
  };

  const embedded = titleAs !== "h1";

  return (
    <div>
      <PageHeader
        title={title}
        as={titleAs}
        compact={embedded}
        count={items.length}
        noun={noun}
        plural={plural}
      />

      {items.length === 0 ? (
        <EmptyState
          mood="worried"
          size="sm"
          title={`No ${plural} yet`}
          description={emptyDescription}
          action={<Button onClick={handleAdd}>Add a {noun}</Button>}
        />
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 rounded-card border bg-card py-2 pr-2 pl-3 shadow-card"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-muted text-muted-foreground">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <p className="min-w-0 flex-1 truncate font-medium">{item.name}</p>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleEdit(item)}
                  aria-label={`Edit ${item.name}`}
                >
                  <Pencil aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => openDelete(item)}
                  aria-label={`Delete ${item.name}`}
                  className="text-muted-foreground hover:bg-danger-soft hover:text-danger"
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>

          <FloatingAction label={`Add ${noun}`} onClick={handleAdd} spacer={!embedded} />
        </>
      )}

      <FormDialog
        open={formOpen}
        onOpenChange={closeForm}
        title={editing ? `Edit ${Noun}` : `Add ${Noun}`}
        onSubmit={handleSubmit}
        submitLabel={editing ? "Save Changes" : `Add ${Noun}`}
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor={nameId} className="text-sm font-medium">
            Name
          </label>
          <Input
            id={nameId}
            placeholder={placeholder}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
      </FormDialog>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={closeDelete}
        title={`Delete ${Noun}`}
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        onConfirm={handleDelete}
      />
    </div>
  );
}
