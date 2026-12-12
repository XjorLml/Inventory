// The typhoon kit: items in a category named for emergencies. Categories are
// the user's own, so this goes by name ("Emergency", "Typhoon kit", "Bagyo",
// "Go bag" and similar).
import { isLow } from "./mood";

const EMERGENCY_NAME = /emergenc|typhoon|bagyo|disaster|go[\s-]?bag|survival|preparedness/i;

/** True for a category name that reads as an emergency kit. */
export const isEmergencyCategory = (name) => Boolean(name) && EMERGENCY_NAME.test(name);

/** True for a product in an emergency category. */
export const isEmergencyItem = (product) => isEmergencyCategory(product?.categories?.name);

/**
 * How ready the emergency kit is: { total, ready, short }. Ready means above
 * the item's minimum; short means low or out (the app's usual rule).
 */
export function getRainReadiness(products = []) {
  const kit = products.filter(isEmergencyItem);
  const short = kit.filter(isLow).length;
  return { total: kit.length, ready: kit.length - short, short };
}
