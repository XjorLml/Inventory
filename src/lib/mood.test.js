import { countStock, getPantryMood, getStockStatus, isLow, isOut } from "./mood";

const item = (quantity, low_stock_threshold) => ({ quantity, low_stock_threshold });

describe("isOut / isLow", () => {
  it("treats zero or less as out of stock", () => {
    expect(isOut(item(0, 2))).toBe(true);
    expect(isOut(item(-1, 2))).toBe(true);
    expect(isOut(item(1, 2))).toBe(false);
  });

  it("treats at or below the minimum as low", () => {
    expect(isLow(item(2, 2))).toBe(true);
    expect(isLow(item(1, 2))).toBe(true);
    expect(isLow(item(3, 2))).toBe(false);
  });

  it("copes with numeric strings and missing values", () => {
    expect(isLow(item("1.5", "2"))).toBe(true);
    expect(isOut(item(null, 2))).toBe(true);
    expect(isLow({ quantity: 3 })).toBe(false);
  });
});

describe("countStock", () => {
  it("counts out, low (above zero) and ok items separately", () => {
    expect(countStock([item(0, 2), item(1, 2), item(2, 2), item(9, 2)])).toEqual({
      out: 1,
      low: 2,
      ok: 1,
    });
  });

  it("returns zeros for an empty pantry", () => {
    expect(countStock([])).toEqual({ out: 0, low: 0, ok: 0 });
    expect(countStock()).toEqual({ out: 0, low: 0, ok: 0 });
  });
});

describe("getPantryMood", () => {
  it("is happy when everything is above its minimum", () => {
    expect(getPantryMood([item(5, 2), item(3, 1)])).toBe("happy");
  });

  it("is worried when something is low but nothing has run out", () => {
    expect(getPantryMood([item(5, 2), item(2, 2)])).toBe("worried");
  });

  it("is sad when anything has run out, even if other items are only low", () => {
    expect(getPantryMood([item(2, 2), item(0, 4), item(9, 1)])).toBe("sad");
  });

  it("is sad for an item at zero with a zero minimum", () => {
    expect(getPantryMood([item(0, 0)])).toBe("sad");
  });

  it("is happy for an empty list (empty states choose their own mood)", () => {
    expect(getPantryMood([])).toBe("happy");
  });
});

describe("getStockStatus", () => {
  it("is out at zero, even with a zero minimum", () => {
    expect(getStockStatus(item(0, 5))).toBe("out");
    expect(getStockStatus(item(0, 0))).toBe("out");
  });

  it("is low at or below the minimum", () => {
    expect(getStockStatus(item(5, 5))).toBe("low");
    expect(getStockStatus(item(2, 5))).toBe("low");
  });

  it("is ok above the minimum", () => {
    expect(getStockStatus(item(6, 5))).toBe("ok");
  });
});
