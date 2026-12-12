import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { sampleWeather } from "@/lib/weather";
import { useLocalWeather } from "@/lib/local-weather";
import ForecastStrip from "./ForecastStrip";
import WeatherChip from "./WeatherChip";
import WeatherSettings from "./WeatherSettings";

jest.mock("@/lib/local-weather", () => ({ useLocalWeather: jest.fn() }));

const NOW = new Date("2026-12-12T14:20:00+08:00").getTime();
const raining = sampleWeather("raining", NOW); // code 63, 26°

const actions = { enable: jest.fn(), disable: jest.fn(), retry: jest.fn() };
function given(state) {
  useLocalWeather.mockReturnValue({
    enabled: false,
    status: "off",
    weather: null,
    alert: null,
    ...actions,
    ...state,
  });
}

const credit = () => screen.getByRole("link", { name: /Weather data by Open-Meteo\.com/ });

describe("WeatherChip", () => {
  it("shows the weather and temperature, with nothing else beside it", () => {
    const { container } = render(<WeatherChip weather={raining} />);

    expect(container).toHaveTextContent(/^Rain · 26°Weather near you: Rain, 26 degrees\.$/);
    expect(screen.getByText("Weather near you: Rain, 26 degrees.")).toHaveClass("sr-only");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});

describe("ForecastStrip", () => {
  const hours = () => within(screen.getByRole("list", { name: "The next few hours" })).getAllByRole("listitem");

  it("shows now and the next five hours, in the forecast's local time", () => {
    // Fetched at 14:20 in Manila; the strip reads Now, 3 PM ... 7 PM
    render(<ForecastStrip weather={sampleWeather("rain-soon", NOW)} />);

    expect(hours()).toHaveLength(6);
    expect(hours().map((li) => li.querySelector("[aria-hidden]").textContent)).toEqual([
      "Now",
      "3 PM",
      "4 PM",
      "5 PM",
      "6 PM",
      "7 PM",
    ]);
  });

  it("gives each hour its weather and chance of rain, for screen readers too", () => {
    render(<ForecastStrip weather={sampleWeather("rain-soon", NOW)} />);

    expect(hours()[0]).toHaveTextContent("Now: Cloudy, 30% chance of rain");
    expect(hours()[2]).toHaveTextContent("4 PM: Rain, 80% chance of rain");
    expect(hours()[3]).toHaveTextContent("5 PM: Heavy rain, 90% chance of rain");
  });

  it("picks out storms in amber and likely rain in blue", () => {
    render(<ForecastStrip weather={sampleWeather("storm", NOW)} />);
    const chance = (li) => within(li).getByText(/^\d+%$/);

    expect(chance(hours()[0])).toHaveClass("text-warning"); // thunderstorm now
    expect(chance(hours()[3])).toHaveClass("text-rain"); // heavy rain
  });

  it("calls a dry hour dry", () => {
    render(<ForecastStrip weather={sampleWeather("clear", NOW)} />);
    expect(hours()[1]).toHaveTextContent("3 PM: Partly cloudy, 10% chance of rain");
    expect(within(hours()[1]).getByText("10%")).toHaveClass("text-muted-foreground");
  });
});

describe("WeatherSettings", () => {
  const toggle = () => screen.getByRole("switch", { name: "Use my location" });

  beforeEach(() => jest.clearAllMocks());

  it("is off at first, and turning it on asks for the location", async () => {
    const user = userEvent.setup();
    given({});
    render(<WeatherSettings />);

    expect(toggle()).toHaveAttribute("aria-checked", "false");
    expect(toggle()).toHaveAccessibleDescription("Off. Alerts follow the rainy season calendar.");

    await user.click(toggle());
    expect(actions.enable).toHaveBeenCalled();
    expect(actions.disable).not.toHaveBeenCalled();
  });

  it("says what's shared, with whom, and credits Open-Meteo", () => {
    given({});
    render(<WeatherSettings />);

    expect(
      screen.getByText(/rounded to about 1 km and sent only to Open-Meteo/),
    ).toHaveTextContent("It's kept in this browser, not in your account. Turning this off forgets it.");
    expect(credit()).toHaveAttribute("href", "https://open-meteo.com/");
  });

  it("shows the weather when it's on, and can be turned off", async () => {
    const user = userEvent.setup();
    given({ enabled: true, status: "ready", weather: raining });
    render(<WeatherSettings />);

    expect(toggle()).toHaveAttribute("aria-checked", "true");
    expect(toggle()).toHaveAccessibleDescription(/^Rain · 26° · checked \d{1,2}:20/);

    await user.click(toggle());
    expect(actions.disable).toHaveBeenCalled();
  });

  it.each([
    ["locating", {}, "Finding your location…"],
    ["loading", {}, "Getting the forecast…"],
    ["unavailable", { enabled: false }, "This browser can't share your location."],
  ])("explains %s", (status, state, text) => {
    given({ enabled: true, status, ...state });
    render(<WeatherSettings />);
    expect(toggle()).toHaveAccessibleDescription(text);
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
  });

  it.each([
    ["denied", undefined, "Location is blocked for this site. Allow it in your browser's site settings, then try again."],
    ["error", "location", "Couldn't find your location."],
    ["error", "weather", "Couldn't get the weather."],
  ])("offers to try again when %s (%s)", async (status, reason, text) => {
    const user = userEvent.setup();
    given({ enabled: reason === "weather", status, reason });
    render(<WeatherSettings />);

    expect(toggle()).toHaveAccessibleDescription(text);
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(actions.retry).toHaveBeenCalled();
  });
});
