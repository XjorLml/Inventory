import { render, screen, within } from "@testing-library/react";
import LowStockList, { isLowStock } from "./LowStockList";

const products = [
  { id: 1, name: "Rice", quantity: 1, low_stock_threshold: 2, categories: { name: "Grains" }, units: { name: "kg" } },
  { id: 2, name: "Oil", quantity: 2, low_stock_threshold: 2, categories: null, units: null },
  { id: 3, name: "Sugar", quantity: 5, low_stock_threshold: 1, categories: { name: "Baking" }, units: { name: "kg" } },
];

describe("isLowStock", () => {
  it("is true at or below the threshold", () => {
    expect(isLowStock({ quantity: 1, low_stock_threshold: 2 })).toBe(true);
    expect(isLowStock({ quantity: 2, low_stock_threshold: 2 })).toBe(true);
    expect(isLowStock({ quantity: 3, low_stock_threshold: 2 })).toBe(false);
  });
});

describe("LowStockList", () => {
  it("lists only products at or below their threshold", () => {
    render(<LowStockList products={products} />);
    expect(screen.getByText("Rice")).toBeInTheDocument();
    expect(screen.getByText("Oil")).toBeInTheDocument();
    expect(screen.queryByText("Sugar")).not.toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("shows the low stock count in the header", () => {
    render(<LowStockList products={products} />);
    expect(screen.getByText("2 items")).toBeInTheDocument();
  });

  it("uses the singular for one item", () => {
    render(<LowStockList products={[products[0]]} />);
    expect(screen.getByText("1 item")).toBeInTheDocument();
  });

  it("shows quantity, unit, category and minimum", () => {
    render(<LowStockList products={[products[0]]} />);
    const card = screen.getByRole("listitem");
    expect(within(card).getByText("Grains")).toBeInTheDocument();
    expect(within(card).getByText("1 kg")).toBeInTheDocument();
    expect(within(card).getByText("Min: 2")).toBeInTheDocument();
  });

  it("falls back to a dash when a product has no category", () => {
    render(<LowStockList products={[products[1]]} />);
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("links each card to products without nesting a button in the link", () => {
    render(<LowStockList products={[products[0]]} />);
    const link = screen.getByRole("link", { name: /restock via products/i });
    expect(link).toHaveAttribute("href", "/products");
    expect(link.querySelector("button")).toBeNull();
  });

  it("shows the empty state when nothing is low", () => {
    render(<LowStockList products={[products[2]]} />);
    expect(screen.getByText("All items are well stocked")).toBeInTheDocument();
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
  });
});
