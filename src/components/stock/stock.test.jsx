import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import StockRow from "./StockRow";
import CategoryChips from "./CategoryChips";

const product = (quantity, min = 4) => ({
  id: 1,
  name: "Sardines",
  quantity,
  low_stock_threshold: min,
  categories: { name: "Canned goods" },
  units: { name: "cans" },
});

const renderRow = (props) =>
  render(
    <ul>
      <StockRow {...props} />
    </ul>,
  );

describe("StockRow", () => {
  it("shows the name, category and quantity, and no pill when stocked", () => {
    renderRow({ product: product(9) });
    const row = screen.getByRole("listitem");
    expect(row).toHaveAttribute("data-stock", "ok");
    expect(row).toHaveTextContent("Sardines");
    expect(row).toHaveTextContent("Canned goods");
    expect(screen.getByRole("status")).toHaveTextContent("9");
    expect(screen.queryByText("Low stock")).not.toBeInTheDocument();
  });

  it.each([
    [2, "low", "Low stock"],
    [0, "out", "Out of stock"],
  ])("tags %i as %s", (quantity, status, label) => {
    renderRow({ product: product(quantity) });
    expect(screen.getByRole("listitem")).toHaveAttribute("data-stock", status);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it("wires the stepper and the tappable number", async () => {
    const user = userEvent.setup();
    const onDecrease = jest.fn();
    const onIncrease = jest.fn();
    const onValueClick = jest.fn();
    renderRow({ product: product(5), onDecrease, onIncrease, onValueClick });

    await user.click(screen.getByRole("button", { name: "Decrease quantity of Sardines" }));
    await user.click(screen.getByRole("button", { name: "Increase quantity of Sardines" }));
    await user.click(screen.getByRole("button", { name: "Set quantity of Sardines, 5 cans" }));
    expect(onDecrease).toHaveBeenCalledTimes(1);
    expect(onIncrease).toHaveBeenCalledTimes(1);
    expect(onValueClick).toHaveBeenCalledTimes(1);
  });

  it("has no number button without onValueClick", () => {
    renderRow({ product: product(5) });
    expect(screen.queryByRole("button", { name: /Set quantity/ })).not.toBeInTheDocument();
  });
});

describe("CategoryChips", () => {
  const chips = [
    { name: "All", count: 12 },
    { name: "Emergency", count: 5, emergency: true, short: 2 },
    { name: "Grains", count: 3 },
  ];

  it("marks the active chip as pressed and reports taps", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<CategoryChips chips={chips} active="All" onChange={onChange} />);

    expect(screen.getByRole("button", { name: /^All/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /^Grains/ })).toHaveAttribute("aria-pressed", "false");
    await user.click(screen.getByRole("button", { name: /^Grains/ }));
    expect(onChange).toHaveBeenCalledWith("Grains");
  });

  it("tells screen readers when the emergency kit needs restocking", () => {
    render(<CategoryChips chips={chips} active="All" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: /^Emergency\s*5\s*, 2 items to restock$/ })).toBeInTheDocument();
  });

  it("says nothing extra when the kit is stocked", () => {
    render(
      <CategoryChips
        chips={[{ name: "Emergency", count: 5, emergency: true, short: 0 }]}
        active="All"
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: /^Emergency\s*5$/ })).toBeInTheDocument();
  });
});
