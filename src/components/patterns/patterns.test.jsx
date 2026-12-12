import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PageHeader, { formatCount } from "./PageHeader";
import EmptyState from "./EmptyState";
import StatusPill from "./StatusPill";
import QuantityStepper from "./QuantityStepper";
import SortSelect from "./SortSelect";
import ListGroup from "./ListGroup";
import { LoadingScreen, ListSkeleton } from "./skeletons";

jest.mock("next/image", () => {
  function MockImage({ priority, ...props }) {
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...props} />;
  }
  return MockImage;
});

describe("formatCount", () => {
  it("uses the singular for exactly one", () => {
    expect(formatCount(1)).toBe("1 item");
    expect(formatCount(0)).toBe("0 items");
    expect(formatCount(12)).toBe("12 items");
  });

  it("takes an irregular plural", () => {
    expect(formatCount(1, "category", "categories")).toBe("1 category");
    expect(formatCount(3, "category", "categories")).toBe("3 categories");
  });
});

describe("PageHeader", () => {
  it("titles the page with an h1 by default", () => {
    render(<PageHeader title="Stock list" />);
    expect(screen.getByRole("heading", { level: 1, name: "Stock list" })).toBeInTheDocument();
  });

  it("uses another heading level when embedded", () => {
    render(<PageHeader title="Products" as="h2" />);
    expect(screen.getByRole("heading", { level: 2, name: "Products" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
  });

  it("shows a count badge only when there is something to count", () => {
    const { rerender } = render(<PageHeader title="Units" />);
    expect(screen.queryByText(/units?$/)).not.toBeInTheDocument();

    rerender(<PageHeader title="Units" count={1} noun="unit" />);
    expect(screen.getByText("1 unit")).toBeInTheDocument();

    // No "0 units" next to an empty state that already says so
    rerender(<PageHeader title="Units" count={0} noun="unit" />);
    expect(screen.queryByText("0 units")).not.toBeInTheDocument();
  });

  it("renders a description, mascot and actions", () => {
    render(
      <PageHeader
        title="Shopping list"
        description="Things to buy"
        mascot={<span data-testid="mascot" />}
        actions={<button type="button">Sort</button>}
      />,
    );
    expect(screen.getByText("Things to buy")).toBeInTheDocument();
    expect(screen.getByTestId("mascot")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sort" })).toBeInTheDocument();
  });
});

describe("EmptyState", () => {
  it("shows Bitbit, an h2 title, a sentence and an action", () => {
    render(
      <EmptyState
        mood="sad"
        title="No items yet"
        description="Add your first item."
        action={<button type="button">Add item</button>}
      />,
    );
    expect(screen.getByRole("heading", { level: 2, name: "No items yet" })).toBeInTheDocument();
    expect(screen.getByText("Add your first item.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add item" })).toBeInTheDocument();
  });

  it("keeps Bitbit out of the accessibility tree, since the title says it all", () => {
    const { container } = render(<EmptyState mood="happy" title="All stocked up" />);
    const img = container.querySelector("img");
    expect(img).toHaveAttribute("src", "/mascot/bitbit-happy.webp");
    expect(img).toHaveAttribute("alt", "");
  });

  it("can be the page's main heading", () => {
    render(<EmptyState titleAs="h1" title="This page wandered off" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("This page wandered off");
  });
});

describe("StatusPill", () => {
  it.each([
    ["ok", "In stock"],
    ["low", "Low stock"],
    ["out", "Out of stock"],
  ])("labels %s as %s, with an icon", (status, label) => {
    const { container } = render(<StatusPill status={status} />);
    const pill = screen.getByText(label);
    expect(pill).toHaveAttribute("data-status", status);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("falls back to in stock for an unknown status", () => {
    render(<StatusPill status="weird" />);
    expect(screen.getByText("In stock")).toBeInTheDocument();
  });
});

describe("QuantityStepper", () => {
  const setup = (props = {}) => {
    const onDecrease = jest.fn();
    const onIncrease = jest.fn();
    const utils = render(
      <QuantityStepper
        name="Rice"
        value={4}
        onDecrease={onDecrease}
        onIncrease={onIncrease}
        {...props}
      />,
    );
    return { ...utils, onDecrease, onIncrease };
  };

  it("names the group and both buttons after the item", () => {
    setup();
    const group = screen.getByRole("group", { name: "Quantity of Rice" });
    expect(within(group).getByRole("button", { name: "Decrease quantity of Rice" })).toBeInTheDocument();
    expect(within(group).getByRole("button", { name: "Increase quantity of Rice" })).toBeInTheDocument();
    expect(within(group).getByRole("status")).toHaveTextContent("4");
  });

  it("calls back on each press", async () => {
    const user = userEvent.setup();
    const { onDecrease, onIncrease } = setup();
    await user.click(screen.getByRole("button", { name: "Decrease quantity of Rice" }));
    await user.click(screen.getByRole("button", { name: "Increase quantity of Rice" }));
    await user.click(screen.getByRole("button", { name: "Increase quantity of Rice" }));
    expect(onDecrease).toHaveBeenCalledTimes(1);
    expect(onIncrease).toHaveBeenCalledTimes(2);
  });

  it("disables decrease at the minimum and increase at the maximum", () => {
    const { rerender } = setup({ value: 0 });
    expect(screen.getByRole("button", { name: /decrease/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /increase/i })).toBeEnabled();

    rerender(<QuantityStepper name="Rice" value={9} max={9} />);
    expect(screen.getByRole("button", { name: /decrease/i })).toBeEnabled();
    expect(screen.getByRole("button", { name: /increase/i })).toBeDisabled();
  });

  it("disables both buttons when disabled", () => {
    setup({ disabled: true });
    expect(screen.getByRole("button", { name: /decrease/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /increase/i })).toBeDisabled();
  });

  it("bumps the number when the value changes, not on first render", () => {
    const { rerender } = setup();
    const number = () => screen.getByRole("status").firstChild;
    expect(number()).not.toHaveClass("motion-safe:animate-bump");

    rerender(<QuantityStepper name="Rice" value={5} />);
    expect(number()).toHaveClass("motion-safe:animate-bump");
    expect(number()).toHaveTextContent("5");
  });

  it("shows the unit under the number at every size", () => {
    const { rerender } = setup({ unit: "kg" });
    expect(screen.getByText("kg")).toBeInTheDocument();

    rerender(<QuantityStepper name="Rice" value={4} unit="kg" size="lg" />);
    expect(screen.getByText("kg")).toBeInTheDocument();
  });

  it("makes the number a named button when onValueClick is given", async () => {
    const user = userEvent.setup();
    const onValueClick = jest.fn();
    render(
      <QuantityStepper
        name="Rice"
        value={4}
        unit="kg"
        onValueClick={onValueClick}
        valueLabel="Set quantity of Rice, 4 kg"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Set quantity of Rice, 4 kg" }));
    expect(onValueClick).toHaveBeenCalledTimes(1);
    // The live region is still there, inside the button
    expect(screen.getByRole("status")).toHaveTextContent("4");
  });
});

describe("SortSelect", () => {
  const options = [
    { label: "Name A–Z", value: "name-asc" },
    { label: "Fewest first", value: "qty-asc" },
  ];

  it("is a native select named by its label", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<SortSelect label="Sort items" value="name-asc" onChange={onChange} options={options} />);

    const select = screen.getByRole("combobox", { name: "Sort items" });
    expect(select).toHaveValue("name-asc");
    await user.selectOptions(select, "qty-asc");
    expect(onChange).toHaveBeenCalledWith("qty-asc");
  });

  it("matches an input's height at the default size", () => {
    const { rerender } = render(
      <SortSelect label="Sort" value="name-asc" onChange={() => {}} options={options} />,
    );
    expect(screen.getByRole("combobox")).toHaveClass("h-9");
    rerender(
      <SortSelect label="Sort" size="default" value="name-asc" onChange={() => {}} options={options} />,
    );
    expect(screen.getByRole("combobox")).toHaveClass("h-11");
  });
});

describe("ListGroup", () => {
  it("is one list holding its rows", () => {
    render(
      <ListGroup aria-label="Units">
        <li>kg</li>
        <li>pcs</li>
      </ListGroup>,
    );
    const list = screen.getByRole("list", { name: "Units" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
  });
});

describe("skeletons", () => {
  it("announce one loading status and hide the placeholder shapes", () => {
    const { container } = render(
      <LoadingScreen label="Loading your products">
        <ListSkeleton rows={3} trailing="actions" />
      </LoadingScreen>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Loading your products");
    const shapes = container.querySelectorAll('[data-slot="skeleton"]');
    expect(shapes.length).toBeGreaterThan(0);
    shapes.forEach((shape) => expect(shape).toHaveAttribute("aria-hidden", "true"));
  });
});
