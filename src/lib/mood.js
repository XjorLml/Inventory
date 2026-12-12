// How Bitbit feels about the pantry. "Low" matches the rest of the app:
// at or below the item's minimum (low_stock_threshold).

export const MOODS = ["happy", "worried", "sad"];

const quantity = (p) => Number(p.quantity) || 0;
const minimum = (p) => Number(p.low_stock_threshold) || 0;

export const isOut = (product) => quantity(product) <= 0;
export const isLow = (product) => quantity(product) <= minimum(product);

/** Counts of out-of-stock items, low items (still above zero) and the rest. */
export function countStock(products = []) {
  let out = 0;
  let low = 0;
  for (const product of products) {
    if (isOut(product)) out++;
    else if (isLow(product)) low++;
  }
  return { out, low, ok: products.length - out - low };
}

export const STOCK_STATUSES = ["ok", "low", "out"];

/** One item's status: "out" at zero, "low" at or below its minimum, else "ok". */
export function getStockStatus(product) {
  if (isOut(product)) return "out";
  if (isLow(product)) return "low";
  return "ok";
}

/** sad if anything has run out, worried if anything is low, otherwise happy. */
export function getPantryMood(products = []) {
  const { out, low } = countStock(products);
  if (out > 0) return "sad";
  if (low > 0) return "worried";
  return "happy";
}
