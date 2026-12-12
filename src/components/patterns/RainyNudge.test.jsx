import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import RainyNudge, { DISMISS_KEY, resetRainyNudge } from "./RainyNudge";

jest.mock("next/image", () => {
  function MockImage({ priority, ...props }) {
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...props} />;
  }
  return MockImage;
});

jest.mock("next/link", () => {
  function MockLink({ children, href, ...props }) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }
  return MockLink;
});

// Manila dates: 31 days before 1 June, mid-season, and the off season
const BEFORE = new Date("2027-05-01T09:00:00+08:00");
const DURING = new Date("2027-07-15T09:00:00+08:00");
const OFF = new Date("2027-12-12T09:00:00+08:00");

const item = (name, quantity, low_stock_threshold) => ({ id: name, name, quantity, low_stock_threshold });
const kitItem = (name, quantity, low_stock_threshold) => ({
  ...item(`kit-${name}`, quantity, low_stock_threshold),
  name,
  categories: { name: "Emergency" },
});
const stocked = [item("Rice", 10, 2)];
const needsRestock = [item("Rice", 10, 2), item("Sardines", 1, 4), item("Candles", 0, 6)];

const region = () => screen.queryByRole("region", { name: "Rainy season reminder" });

describe("RainyNudge", () => {
  beforeEach(() => resetRainyNudge());

  it("counts down before the season and links to the shopping list", () => {
    const { container } = render(<RainyNudge products={needsRestock} date={BEFORE} />);
    expect(region()).toHaveTextContent("Rainy season starts in 5 weeks");
    expect(region()).toHaveTextContent("2 items need restocking. Stock up before the rain.");
    expect(screen.getByRole("link", { name: "See shopping list" })).toHaveAttribute(
      "href",
      "/shopping-list",
    );
    expect(container.querySelector("img")).toHaveAttribute("src", "/mascot/bitbit-worried.webp");
  });

  it("brings the umbrella during the season", () => {
    const { container } = render(<RainyNudge products={needsRestock} date={DURING} />);
    expect(region()).toHaveTextContent("It's rainy season");
    expect(container.querySelector("img")).toHaveAttribute("src", "/mascot/bitbit-umbrella.webp");
  });

  it("uses the singular for one item", () => {
    render(<RainyNudge products={[item("Sardines", 1, 4)]} date={BEFORE} />);
    expect(region()).toHaveTextContent("1 item needs restocking.");
  });

  it("stays hidden in the off season while the emergency kit is fine", () => {
    render(<RainyNudge products={[...needsRestock, kitItem("Batteries", 12, 8)]} date={OFF} />);
    expect(region()).not.toBeInTheDocument();
  });

  it("speaks up in the off season when the emergency kit needs restocking", () => {
    const { container } = render(
      <RainyNudge products={[...needsRestock, kitItem("Candles", 0, 6)]} date={OFF} />,
    );
    expect(region()).toHaveAttribute("data-season", "off");
    expect(region()).toHaveTextContent("Rainy season is about 6 months away");
    expect(region()).toHaveTextContent("1 emergency item needs restocking. Top up now, before the rush.");
    expect(screen.getByRole("link", { name: "See shopping list" })).toBeInTheDocument();
    // Quieter than in season: an umbrella icon, not another Bitbit
    expect(container.querySelector("img")).not.toBeInTheDocument();
  });

  it("adds how the emergency kit is doing in season", () => {
    render(
      <RainyNudge
        products={[...needsRestock, kitItem("Candles", 0, 6), kitItem("Water", 18, 12)]}
        date={BEFORE}
      />,
    );
    expect(region()).toHaveTextContent("Emergency kit: 1 of 2 ready");
  });

  it("leaves the kit out when there is no emergency category", () => {
    render(<RainyNudge products={needsRestock} date={BEFORE} />);
    expect(region()).not.toHaveTextContent("Emergency kit");
  });

  it("stays hidden when nothing needs restocking", () => {
    render(<RainyNudge products={stocked} date={BEFORE} />);
    expect(region()).not.toBeInTheDocument();
  });

  it("can leave out the shopping list link (on the shopping list itself)", () => {
    render(<RainyNudge products={needsRestock} date={BEFORE} showLink={false} />);
    expect(region()).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("can be dismissed for the rest of the session", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<RainyNudge products={needsRestock} date={BEFORE} />);

    await user.click(screen.getByRole("button", { name: "Dismiss rainy season reminder" }));
    expect(region()).not.toBeInTheDocument();
    expect(window.sessionStorage.getItem(DISMISS_KEY)).toBe("1");

    // Another screen later in the session
    unmount();
    render(<RainyNudge products={needsRestock} date={BEFORE} />);
    expect(region()).not.toBeInTheDocument();
  });
});
