import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { sampleWeather } from "@/lib/weather";
import RainyNudge, { DISMISS_KEY, PAGASA_URL, resetRainyNudge } from "./RainyNudge";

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
    expect(window.sessionStorage.getItem(DISMISS_KEY)).toBe("before");

    // Another screen later in the session
    unmount();
    render(<RainyNudge products={needsRestock} date={BEFORE} />);
    expect(region()).not.toBeInTheDocument();
  });

  describe("with the weather on", () => {
    const at = (kind) => sampleWeather(kind, OFF.getTime());
    const alert = () => screen.queryByRole("region", { name: "Weather alert" });
    const credit = () => screen.getByRole("link", { name: /Weather data by Open-Meteo\.com/ });

    it("warns of a storm even when the pantry is stocked", () => {
      render(<RainyNudge products={stocked} date={OFF} weather={at("storm")} />);

      expect(alert()).toHaveAttribute("data-alert", "storm");
      expect(within(alert()).getByText("Storm alert")).toHaveClass("text-warning");
      expect(alert()).toHaveTextContent("Storm weather near you");
      expect(alert()).toHaveTextContent("Your pantry is stocked.");
      expect(
        screen.getByRole("link", { name: "PAGASA warnings (official, opens in a new tab)" }),
      ).toHaveAttribute("href", PAGASA_URL);
      expect(credit()).toHaveAttribute("href", "https://open-meteo.com/");
      // Nothing to buy, so no shopping list
      expect(screen.queryByRole("link", { name: "See shopping list" })).not.toBeInTheDocument();
    });

    it("counts what to restock in a storm, with the emergency kit", () => {
      const products = [...needsRestock, kitItem("Water", 18, 12)];
      const { container } = render(<RainyNudge products={products} date={OFF} weather={at("storm")} />);

      expect(alert()).toHaveTextContent("2 items need restocking. Only go out if it's safe.");
      expect(alert()).toHaveTextContent("Emergency kit: 1 of 1 ready");
      expect(screen.getByRole("link", { name: "See shopping list" })).toBeInTheDocument();
      expect(container.querySelector("img")).toHaveAttribute("src", "/mascot/bitbit-umbrella.webp");
    });

    it("says it's raining when something needs restocking", () => {
      render(<RainyNudge products={needsRestock} date={OFF} weather={at("raining")} />);

      expect(alert()).toHaveAttribute("data-alert", "raining");
      expect(within(alert()).getByText("Rain alert")).toHaveClass("text-rain");
      expect(alert()).toHaveTextContent("It's raining near you");
      expect(alert()).toHaveTextContent("2 items need restocking. Stock up between downpours.");
      expect(credit()).toBeInTheDocument();
      expect(screen.queryByRole("link", { name: /PAGASA/ })).not.toBeInTheDocument();
    });

    it("shows the next few hours, starting now", () => {
      // 9 AM in Manila
      render(<RainyNudge products={needsRestock} date={OFF} weather={at("storm")} />);
      const hours = within(
        within(alert()).getByRole("list", { name: "The next few hours" }),
      ).getAllByRole("listitem");

      expect(hours).toHaveLength(6);
      expect(hours[0]).toHaveTextContent("Now: Thunderstorm, 95% chance of rain");
      expect(hours[1]).toHaveTextContent("10 AM: Thunderstorm, 95% chance of rain");
      expect(hours[5]).toHaveTextContent("2 PM: Light rain, 60% chance of rain");
    });

    it("leaves the hours out of the season reminder", () => {
      render(<RainyNudge products={needsRestock} date={BEFORE} weather={at("clear")} />);
      expect(region()).toBeInTheDocument();
      expect(screen.queryByRole("list")).not.toBeInTheDocument();
    });

    it("says when rain is likely", () => {
      render(<RainyNudge products={needsRestock} date={OFF} weather={at("rain-soon")} />);

      expect(alert()).toHaveTextContent("Rain likely in about 2 hours");
      expect(alert()).toHaveTextContent("Stock up before the rain.");
    });

    it("keeps quiet about rain when nothing needs restocking", () => {
      render(<RainyNudge products={stocked} date={DURING} weather={at("raining")} />);
      expect(alert()).not.toBeInTheDocument();
      expect(region()).not.toBeInTheDocument();
    });

    it("comes before the season", () => {
      render(<RainyNudge products={needsRestock} date={BEFORE} weather={at("raining")} />);
      expect(alert()).toHaveTextContent("It's raining near you");
      expect(region()).not.toBeInTheDocument();
    });

    it("falls back to the season when the weather is calm", () => {
      render(<RainyNudge products={needsRestock} date={BEFORE} weather={at("clear")} />);
      expect(region()).toHaveTextContent("Rainy season starts in 5 weeks");
    });

    it("is dismissed separately from the season reminder", async () => {
      const user = userEvent.setup();
      const first = render(<RainyNudge products={needsRestock} date={BEFORE} weather={null} />);
      await user.click(screen.getByRole("button", { name: "Dismiss rainy season reminder" }));
      first.unmount();

      // A storm later the same session still shows
      const second = render(
        <RainyNudge products={needsRestock} date={BEFORE} weather={at("storm")} />,
      );
      expect(alert()).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Dismiss weather alert" }));
      expect(alert()).not.toBeInTheDocument();
      expect(window.sessionStorage.getItem(DISMISS_KEY)).toBe("before,storm");
      second.unmount();

      // Rain is a new topic
      render(<RainyNudge products={needsRestock} date={BEFORE} weather={at("raining")} />);
      expect(alert()).toHaveTextContent("It's raining near you");
    });
  });
});
