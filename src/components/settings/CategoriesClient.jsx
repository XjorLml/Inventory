"use client";

import { useState } from "react";
import { createSupabaseClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PageHeader from "@/components/patterns/PageHeader";
import FloatingAction from "@/components/patterns/FloatingAction";
import { toast } from "sonner";
import { FormDialog } from "@/components/ui/FormDialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useDialogState } from "@/hooks/useDialogState";

export default function CategoriesClient({ categories, titleAs = "h1" }) {
  const supabase = createSupabaseClient();
  const router = useRouter();
  const [name, setName] = useState("");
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

  const handleEdit = (category) => {
    setName(category.name);
    openEdit(category);
  };

  const handleSubmit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error("Name cannot be empty");
      return;
    }

    const payload = { name: trimmed };
    if (!editing) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Not authenticated");
        return;
      }
      payload.user_id = user.id;
    }

    const { error } = editing
      ? await supabase
          .from("categories")
          .update({ name: trimmed })
          .eq("id", editing.id)
      : await supabase.from("categories").insert(payload);

    if (error) {
      toast.error("Operation failed");
      return;
    }

    closeForm();
    setName("");
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const { id, name } = deleteTarget;
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) {
      toast.error(`Failed to delete "${name}"`);
      return;
    }
    closeDelete();
    router.refresh();
  };

  return (
    <div>
      <PageHeader
        title="Categories"
        as={titleAs}
        count={categories.length}
        noun="category"
        plural="categories"
      />

      {/* Empty state */}
      {categories.length === 0 && (
        <div className="text-center py-24 text-muted-foreground">
          <p className="text-5xl mb-3">🏷️</p>
          <p className="font-medium">No categories yet</p>
          <p className="text-sm mt-1">Tap + to add one</p>
        </div>
      )}

      {/* Category cards */}
      <div className="flex flex-col gap-3">
        {categories.map((category) => (
          <div
            key={category.id}
            className="bg-card rounded-xl border border-transparent px-4 py-3 flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">🏷️</span>
              <p className="font-medium text-sm">{category.name}</p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                className="text-xs"
                onClick={() => handleEdit(category)}
              >
                ✏️ Edit
              </Button>
              <Button
                size="sm"
                variant="destructive"
                className="text-xs"
                onClick={() => openDelete(category)}
              >
                🗑️
              </Button>
            </div>
          </div>
        ))}
      </div>

      <FloatingAction
        label="Add category"
        onClick={() => {
          setName("");
          openAdd();
        }}
      />

      <FormDialog
        open={formOpen}
        onOpenChange={closeForm}
        title={editing ? "Edit Category" : "Add Category"}
        onSubmit={handleSubmit}
        submitLabel={editing ? "Save Changes" : "Add Category"}
      >
        <Input
          placeholder="Category name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </FormDialog>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={closeDelete}
        title="Delete Category"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        onConfirm={handleDelete}
      />
    </div>
  );
}
