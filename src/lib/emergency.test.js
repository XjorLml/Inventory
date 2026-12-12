import { getRainReadiness, isEmergencyCategory, isEmergencyItem } from "./emergency";

const item = (category, quantity, low_stock_threshold) => ({
  categories: category ? { name: category } : null,
  quantity,
  low_stock_threshold,
});

describe("isEmergencyCategory", () => {
  it.each(["Emergency", "emergency kit", "Typhoon kit", "Bagyo", "Go bag", "Go-bag", "Disaster supplies"])(
    "treats %s as an emergency category",
    (name) => {
      expect(isEmergencyCategory(name)).toBe(true);
    },
  );

  it.each(["Grains", "Canned goods", "", null, undefined])("does not treat %p as one", (name) => {
    expect(isEmergencyCategory(name)).toBe(false);
  });
});

describe("isEmergencyItem", () => {
  it("goes by the product's category name", () => {
    expect(isEmergencyItem(item("Emergency", 1, 0))).toBe(true);
    expect(isEmergencyItem(item("Grains", 1, 0))).toBe(false);
    expect(isEmergencyItem(item(null, 1, 0))).toBe(false);
  });
});

describe("getRainReadiness", () => {
  it("counts emergency items above their minimum as ready", () => {
    const products = [
      item("Emergency", 18, 12), // ready
      item("Emergency", 6, 6), // at the minimum: low
      item("Emergency", 0, 4), // out
      item("Emergency", 3, 1), // ready
      item("Grains", 0, 2), // not in the kit
    ];
    expect(getRainReadiness(products)).toEqual({ total: 4, ready: 2, short: 2 });
  });

  it("is empty without an emergency category", () => {
    expect(getRainReadiness([item("Grains", 1, 0)])).toEqual({ total: 0, ready: 0, short: 0 });
    expect(getRainReadiness()).toEqual({ total: 0, ready: 0, short: 0 });
  });
});
