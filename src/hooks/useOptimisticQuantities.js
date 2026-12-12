import { useRef, useState } from "react";

const without = (object, key) => {
  const copy = { ...object };
  delete copy[key];
  return copy;
};

/**
 * Shows a new quantity the moment it's tapped, then saves it.
 *
 * save(id, quantity) must resolve to { error } (a Supabase update does).
 * Saves for one item run one at a time, in tap order, so quick taps can't
 * land out of order. If a save fails, the row goes back to the server's
 * value, the saves queued behind it are dropped and onError(product, error)
 * runs. When an item's last save succeeds, onSaved() runs (refresh there).
 *
 * The shown value is kept until fresh products arrive from the server.
 */
export function useOptimisticQuantities(products, save, { onError, onSaved } = {}) {
  // id -> { quantity, pending }: shown before the server confirms
  const [overrides, setOverrides] = useState({});
  const queues = useRef(new Map());

  // Fresh rows from the server: drop shown values no longer waiting on a save
  const [seen, setSeen] = useState(products);
  if (products !== seen) {
    setSeen(products);
    setOverrides((current) =>
      Object.fromEntries(Object.entries(current).filter(([, entry]) => entry.pending > 0)),
    );
  }

  const quantityOf = (product) => overrides[product.id]?.quantity ?? product.quantity;

  const setQuantity = (product, quantity) => {
    const { id } = product;
    setOverrides((current) => ({
      ...current,
      [id]: { quantity, pending: (current[id]?.pending ?? 0) + 1 },
    }));

    const previous = queues.current.get(id) ?? Promise.resolve(true);
    const job = previous.then(async (ok) => {
      if (!ok) return false; // an earlier save failed and the row was rolled back
      let error;
      try {
        ({ error } = await save(id, quantity));
      } catch (thrown) {
        error = thrown;
      }
      if (error) {
        queues.current.delete(id);
        setOverrides((current) => without(current, id));
        onError?.(product, error);
        return false;
      }
      setOverrides((current) =>
        current[id] ? { ...current, [id]: { ...current[id], pending: current[id].pending - 1 } } : current,
      );
      return true;
    });
    queues.current.set(id, job);

    job.then((ok) => {
      if (queues.current.get(id) !== job) return; // more taps queued behind this one
      queues.current.delete(id);
      if (ok) onSaved?.();
    });
  };

  return { quantityOf, setQuantity };
}
