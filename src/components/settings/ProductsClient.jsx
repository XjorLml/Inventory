"use client";

import { useEffect, useId, useState } from "react";
import { createSupabaseClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/patterns/PageHeader";
import FloatingAction from "@/components/patterns/FloatingAction";
import EmptyState from "@/components/patterns/EmptyState";
import StatusPill from "@/components/patterns/StatusPill";
import { Input } from "@/components/ui/input";
import { Search, ArrowUpDown, Pencil, Tag, Trash2 } from "lucide-react";
import { getStockStatus } from "@/lib/mood";
import { notify } from "@/lib/notify";
import { FormDialog } from "@/components/ui/FormDialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useDialogState } from "@/hooks/useDialogState";

const SORT_OPTIONS = [
  { label: "Name A–Z", value: "name-asc" },
  { label: "Name Z–A", value: "name-desc" },
  { label: "Qty Low–High", value: "qty-asc" },
  { label: "Qty High–Low", value: "qty-desc" },
]

const emptyForm = {
  name: "",
  category_id: "",
  unit_id: "",
  quantity: "1",
  low_stock_threshold: "1",
};

const NUMERIC_FIELDS = new Set(["quantity", "low_stock_threshold"]);

// Native selects, sized and styled like Input
const SELECT_CLASS =
  "h-11 w-full rounded-[var(--radius-control)] border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

const REQUIRED_FIELDS = [
  { key: "name", label: "Product name" },
  { key: "category_id", label: "Category" },
  { key: "unit_id", label: "Unit" },
];

/**
 * openAddOnLoad opens the add form straight away (the page passes it for
 * /products?add=1, the stock list's "Add item" link).
 */
export default function ProductsClient({
  products,
  categories,
  units,
  titleAs = "h1",
  openAddOnLoad = false,
}) {
  const supabase = createSupabaseClient();
  const router = useRouter();
  const ids = useId();
  const fieldId = (name) => `${ids}-${name}`;

  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("name-asc");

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
  } = useDialogState({ initialFormOpen: openAddOnLoad });

  // Drop ?add=1 once the form is open, so a refresh doesn't reopen it
  useEffect(() => {
    if (!openAddOnLoad) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("add");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }, [openAddOnLoad]);

  // Allow decimal only for KG
  const allowsDecimal = (unitId) => {
    const unit = units.find((u) => u.id === unitId);

    if (!unit) return false;

    return ["kg", "kilogram", "g", "gram", "l", "liter"].includes(
      unit.name.toLowerCase(),
    );
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Numeric validation
    if (NUMERIC_FIELDS.has(name)) {
      const decimalAllowed = allowsDecimal(form.unit_id);

      // Allow empty while typing
      if (value === "") {
        setForm((prev) => ({
          ...prev,
          [name]: "",
        }));
        return;
      }

      // KG => decimal
      // Others => whole numbers only
      const regex = decimalAllowed ? /^\d*\.?\d*$/ : /^\d*$/;

      if (!regex.test(value)) {
        return;
      }
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // A fresh form each time, not the last product that was edited
  const handleAdd = () => {
    setForm(emptyForm);
    openAdd();
  };

  const handleEdit = (product) => {
    setForm({
      id: product.id,
      name: product.name,
      category_id: product.category_id,
      unit_id: product.unit_id,
      quantity: String(product.quantity),
      low_stock_threshold: String(product.low_stock_threshold),
    });

    openEdit(product);
  };

  const handleSubmit = async () => {
    const missing = REQUIRED_FIELDS.filter(
      ({ key }) => !form[key]?.toString().trim(),
    ).map(({ label }) => label);

    if (missing.length > 0) {
      notify.error(`Please fill in: ${missing.join(", ")}`);
      return;
    }

    const payload = {
      ...form,
      quantity: parseFloat(form.quantity),
      low_stock_threshold: parseFloat(form.low_stock_threshold),
    };

    // Validate numbers
    if (isNaN(payload.quantity) || isNaN(payload.low_stock_threshold)) {
      notify.error("Please enter valid numbers");
      return;
    }

    // Prevent decimals for non-KG units
    const decimalAllowed = allowsDecimal(form.unit_id);

    if (
      !decimalAllowed &&
      (!Number.isInteger(payload.quantity) ||
        !Number.isInteger(payload.low_stock_threshold))
    ) {
      notify.error("Only whole numbers are allowed for this unit");
      return;
    }

    if (!editing) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        notify.error("Not authenticated");
        return;
      }
      payload.user_id = user.id;
    }

    const { error } = editing
      ? await supabase.from("products").update(payload).eq("id", editing.id)
      : await supabase.from("products").insert(payload);

    if (error) {
      if (error.message?.includes("unique constraint")) {
        notify.error('A product with this name already exists');
      } else {
        notify.error("Operation failed");
      }
      return;
    }

    notify.success(editing ? "Product updated" : "Product added");

    closeForm();
    setForm(emptyForm);
    router.refresh();
  };

  // Search & sort
  const query = search.toLowerCase()
  const displayed = products
    .filter((p) => !query || p.name.toLowerCase().includes(query))
    .sort((a, b) => {
      switch (sort) {
        case "name-desc": return b.name.localeCompare(a.name)
        case "qty-asc": return a.quantity - b.quantity
        case "qty-desc": return b.quantity - a.quantity
        default: return a.name.localeCompare(b.name)
      }
    })

  const handleDelete = async () => {
    if (!deleteTarget) return;

    const { id, name } = deleteTarget;

    const { error } = await supabase.from("products").delete().eq("id", id);

    if (error) {
      notify.error(`Failed to delete "${name}"`);
      return;
    }

    notify.success("Product deleted");

    closeDelete();
    router.refresh();
  };

  const embedded = titleAs !== "h1";

  return (
    <div>
      <PageHeader
        title="Products"
        as={titleAs}
        compact={embedded}
        count={products.length}
        actions={
          products.length > 0 && (
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort products"
                className="h-9 cursor-pointer appearance-none rounded-full border bg-card pr-8 pl-3 text-sm font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/60"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <ArrowUpDown
                size={14}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
              />
            </div>
          )
        }
      />

      {products.length === 0 ? (
        <EmptyState
          mood="sad"
          size="sm"
          title="No products yet"
          description="Add the things you keep at home to start counting."
          action={<Button onClick={handleAdd}>Add your first product</Button>}
        />
      ) : (
        <>
          {/* Search */}
          <div className="relative mb-4">
            <label htmlFor={fieldId("search")} className="sr-only">
              Search products
            </label>
            <Search
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id={fieldId("search")}
              type="search"
              placeholder="Search products…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          {displayed.length === 0 ? (
            <EmptyState
              mood="worried"
              size="sm"
              title={`No products match "${search}"`}
              description="Try a different search term."
              action={
                <Button variant="outline" onClick={() => setSearch("")}>
                  Clear search
                </Button>
              }
            />
          ) : (
            <ul className="flex flex-col gap-2">
              {displayed.map((product) => {
                const status = getStockStatus(product);
                return (
                  <li
                    key={product.id}
                    data-stock={status}
                    className="flex items-center gap-2 rounded-card border bg-card py-3 pr-2 pl-4 shadow-card"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <p className="font-medium">{product.name}</p>
                        {status !== "ok" && <StatusPill status={status} />}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Tag size={14} aria-hidden="true" />
                          {product.categories?.name ?? "—"}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {product.quantity} {product.units?.name ?? ""}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">Min {product.low_stock_threshold}</span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(product)}
                      aria-label={`Edit ${product.name}`}
                    >
                      <Pencil aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openDelete(product)}
                      aria-label={`Delete ${product.name}`}
                      className="text-muted-foreground hover:bg-danger-soft hover:text-danger"
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}

          <FloatingAction label="Add product" onClick={handleAdd} spacer={!embedded} />
        </>
      )}

      {/* Form Dialog */}
      <FormDialog
        open={formOpen}
        onOpenChange={closeForm}
        title={editing ? "Edit Product" : "Add Product"}
        onSubmit={handleSubmit}
        submitLabel={editing ? "Save Changes" : "Add Product"}
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor={fieldId("name")} className="text-sm font-medium">
            Name
          </label>
          <Input
            id={fieldId("name")}
            placeholder="Product name"
            name="name"
            value={form.name}
            onChange={handleChange}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={fieldId("category")} className="text-sm font-medium">
              Category
            </label>
            <select
              id={fieldId("category")}
              name="category_id"
              value={form.category_id}
              onChange={handleChange}
              className={SELECT_CLASS}
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={fieldId("unit")} className="text-sm font-medium">
              Unit
            </label>
            <select
              id={fieldId("unit")}
              name="unit_id"
              value={form.unit_id}
              onChange={handleChange}
              className={SELECT_CLASS}
            >
              <option value="">Select unit</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={fieldId("quantity")} className="text-sm font-medium">
              Quantity
            </label>
            <Input
              id={fieldId("quantity")}
              placeholder="Quantity"
              name="quantity"
              type="text"
              inputMode={allowsDecimal(form.unit_id) ? "decimal" : "numeric"}
              value={form.quantity}
              onChange={handleChange}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={fieldId("minimum")} className="text-sm font-medium">
              Low stock at
            </label>
            <Input
              id={fieldId("minimum")}
              placeholder="Low stock threshold"
              name="low_stock_threshold"
              type="text"
              inputMode={allowsDecimal(form.unit_id) ? "decimal" : "numeric"}
              value={form.low_stock_threshold}
              onChange={handleChange}
              aria-describedby={fieldId("minimum-hint")}
            />
          </div>
        </div>
        <p id={fieldId("minimum-hint")} className="-mt-2 text-xs text-muted-foreground">
          Bitbit warns you when the quantity is at or below this number.
        </p>
      </FormDialog>

      {/* Delete Dialog */}
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={closeDelete}
        title="Delete Product"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        onConfirm={handleDelete}
      />
    </div>
  );
}
