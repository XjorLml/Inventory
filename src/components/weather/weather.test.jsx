import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { sampleWeather } from "@/lib/weather";
import { useLocalWeather } from "@/lib/local-weather";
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
  it("shows the weather and temperature, and credits Open-Meteo", () => {
    const { container } = render(<WeatherChip weather={raining} />);

    expect(container).toHaveTextContent("Rain · 26°");
    expect(screen.getByText("Weather near you: Rain, 26 degrees.")).toHaveClass("sr-only");
    expect(credit()).toHaveAttribute("href", "https://open-meteo.com/");
    expect(credit()).toHaveAttribute("target", "_blank");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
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
