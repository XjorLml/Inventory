import { useState } from "react";

// Open/closed is tracked separately from the item being edited or deleted.
// Closing keeps the item until the next open, so the dialog's text doesn't
// change (to "Add…" or `delete "undefined"`) during its closing animation.
// initialFormOpen opens the add form on first render (for example from ?add=1).
export function useDialogState({ initialFormOpen = false } = {}) {
  const [formOpen, setFormOpen] = useState(initialFormOpen);
  const [editing, setEditing] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setFormOpen(true);
  };

  const openDelete = (item) => {
    setDeleteTarget(item);
    setDeleteOpen(true);
  };

  const closeForm = () => setFormOpen(false);

  const closeDelete = () => setDeleteOpen(false);

  return {
    formOpen,
    editing,
    deleteOpen,
    deleteTarget,
    openAdd,
    openEdit,
    openDelete,
    closeForm,
    closeDelete,
  };
}
