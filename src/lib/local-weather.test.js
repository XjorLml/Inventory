import { act, renderHook, waitFor } from "@testing-library/react";
import {
  REFRESH_AFTER_MS,
  SHOW_FOR_MS,
  STORAGE_KEY,
  resetLocalWeather,
  useLocalWeather,
} from "./local-weather";

const HERE = { latitude: 14.599512, longitude: 120.984222 }; // rounds to 14.6, 120.98
const ELSEWHERE = { latitude: 10.3157, longitude: 123.8854 }; // rounds to 10.32, 123.89

// An Open-Meteo response whose first hour is the one we're in
function response({ code = 1, temperature = 31 } = {}) {
  const hour = Math.floor(Date.now() / 3_600_000) * 3600;
  return {
    current: { temperature_2m: temperature, weather_code: code, precipitation: 0, wind_speed_10m: 9, is_day: 1 },
    hourly: {
      time: [hour, hour + 3600],
      precipitation_probability: [5, 5],
      precipitation: [0, 0],
      weather_code: [code, 1],
      wind_speed_10m: [9, 9],
    },
  };
}
const ok = (json) => Promise.resolve({ ok: true, json: () => Promise.resolve(json) });

function stored() {
  return JSON.parse(window.localStorage.getItem(STORAGE_KEY));
}

// A forecast saved by an earlier visit, ageMs old
function seed(ageMs, coords = { latitude: 14.6, longitude: 120.98 }) {
  const fetchedAt = Date.now() - ageMs;
  const forecast = {
    temperature: 28,
    code: 3,
    isDay: true,
    precipitation: 0,
    wind: 5,
    hours: [],
    utcOffset: 28800,
    fetchedAt,
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ enabled: true, coords, forecast }));
}

const requested = () => new URL(global.fetch.mock.calls.at(-1)[0]).searchParams;

let getCurrentPosition;
let permission;
const realFetch = global.fetch;

beforeEach(() => {
  resetLocalWeather();
  getCurrentPosition = jest.fn((success) => success({ coords: HERE }));
  Object.defineProperty(navigator, "geolocation", {
    value: { getCurrentPosition },
    configurable: true,
  });
  permission = "prompt";
  Object.defineProperty(navigator, "permissions", {
    value: { query: jest.fn(() => Promise.resolve({ state: permission })) },
    configurable: true,
  });
  global.fetch = jest.fn(() => ok(response()));
});

afterEach(() => {
  delete navigator.geolocation;
  delete navigator.permissions;
  global.fetch = realFetch;
});

describe("useLocalWeather", () => {
  it("stays off, and never asks for the location, until it's turned on", async () => {
    const { result } = renderHook(() => useLocalWeather());
    expect(result.current).toMatchObject({ enabled: false, status: "off", weather: null, alert: null });
    await act(async () => {});
    expect(getCurrentPosition).not.toHaveBeenCalled();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("shows the switch on while the browser finds the location", () => {
    getCurrentPosition.mockImplementation(() => {});
    const { result } = renderHook(() => useLocalWeather());
    act(() => {
      result.current.enable();
    });
    expect(result.current).toMatchObject({ enabled: true, status: "locating" });
  });

  it("rounds the location to about 1 km, gets a forecast and keeps it in this browser", async () => {
    global.fetch.mockImplementation(() => ok(response({ code: 63, temperature: 26.4 })));
    const { result } = renderHook(() => useLocalWeather());

    await act(() => result.current.enable());

    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(requested().get("latitude")).toBe("14.60");
    expect(requested().get("longitude")).toBe("120.98");
    // Nothing that identifies the app or the person goes with it
    expect(global.fetch.mock.calls[0][1]).toEqual({ credentials: "omit", referrerPolicy: "no-referrer" });
    expect(getCurrentPosition.mock.calls[0][2]).toMatchObject({ enableHighAccuracy: false });

    expect(result.current).toMatchObject({ enabled: true, status: "ready" });
    expect(result.current.weather).toMatchObject({ temperature: 26.4, code: 63 });
    expect(result.current.alert).toEqual({ kind: "raining", inHours: 0 });
    expect(stored().coords).toEqual({ latitude: 14.6, longitude: 120.98 });
  });

  it("stays off when the location is blocked", async () => {
    getCurrentPosition.mockImplementation((success, fail) => fail({ code: 1 }));
    const { result } = renderHook(() => useLocalWeather());

    await act(() => result.current.enable());

    expect(result.current).toMatchObject({ enabled: false, status: "denied" });
    expect(global.fetch).not.toHaveBeenCalled();
    expect(stored()).toBeNull();
  });

  it("says so when the browser can't share a location", async () => {
    delete navigator.geolocation;
    const { result } = renderHook(() => useLocalWeather());

    await act(() => result.current.enable());

    expect(result.current).toMatchObject({ enabled: false, status: "unavailable" });
  });

  it("can try again when finding the location times out", async () => {
    getCurrentPosition.mockImplementationOnce((success, fail) => fail({ code: 3 }));
    const { result } = renderHook(() => useLocalWeather());

    await act(() => result.current.enable());
    expect(result.current).toMatchObject({ enabled: false, status: "error", reason: "location" });

    await act(() => result.current.retry());
    expect(result.current.status).toBe("ready");
  });

  it("can try again when the forecast fails", async () => {
    global.fetch.mockImplementationOnce(() => Promise.resolve({ ok: false, status: 503 }));
    const { result } = renderHook(() => useLocalWeather());

    await act(() => result.current.enable());
    expect(result.current).toMatchObject({ enabled: true, status: "error", reason: "weather" });

    await act(() => result.current.retry());
    expect(result.current.status).toBe("ready");
    expect(global.fetch).toHaveBeenCalledTimes(2);
    // The second try uses the saved place, without asking again
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
  });

  it("uses a recent forecast without asking again", async () => {
    seed(REFRESH_AFTER_MS - 60_000);
    const { result } = renderHook(() => useLocalWeather());

    expect(result.current).toMatchObject({ enabled: true, status: "ready" });
    expect(result.current.weather.temperature).toBe(28);
    await act(async () => {});
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("fetches again over a forecast saved without its place's UTC offset", async () => {
    seed(60_000);
    const saved = stored();
    delete saved.forecast.utcOffset;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));

    const { result } = renderHook(() => useLocalWeather());
    expect(result.current).toMatchObject({ enabled: true, status: "loading", weather: null });
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it("refreshes an old forecast for the saved place, without a location prompt", async () => {
    seed(REFRESH_AFTER_MS + 60_000);
    const { result } = renderHook(() => useLocalWeather());
    // Still shown while the new one loads
    expect(result.current.weather.temperature).toBe(28);

    await waitFor(() => expect(result.current.weather.temperature).toBe(31));
    expect(getCurrentPosition).not.toHaveBeenCalled();
    expect(requested().get("latitude")).toBe("14.60");
  });

  it("follows the person when the browser already allows location", async () => {
    permission = "granted";
    getCurrentPosition.mockImplementation((success) => success({ coords: ELSEWHERE }));
    seed(REFRESH_AFTER_MS + 60_000);
    renderHook(() => useLocalWeather());

    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    expect(requested().get("latitude")).toBe("10.32");
    await waitFor(() => expect(stored().coords).toEqual({ latitude: 10.32, longitude: 123.89 }));
  });

  it("forgets the location when it has since been blocked in the browser", async () => {
    permission = "denied";
    seed(REFRESH_AFTER_MS + 60_000);
    const { result } = renderHook(() => useLocalWeather());

    await waitFor(() => expect(result.current.status).toBe("denied"));
    expect(result.current.enabled).toBe(false);
    expect(stored()).toBeNull();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("doesn't show a forecast that's hours old", async () => {
    let finish;
    global.fetch.mockImplementation(() => new Promise((resolve) => (finish = resolve)));
    seed(SHOW_FOR_MS + 60_000);
    const { result } = renderHook(() => useLocalWeather());

    expect(result.current).toMatchObject({ enabled: true, status: "loading", weather: null });
    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    await act(async () => finish({ ok: true, json: () => Promise.resolve(response()) }));
    expect(result.current.status).toBe("ready");
  });

  it("makes one request for every screen that shows the weather", async () => {
    seed(REFRESH_AFTER_MS + 60_000);
    const first = renderHook(() => useLocalWeather());
    const second = renderHook(() => useLocalWeather());

    await waitFor(() => expect(first.result.current.weather.temperature).toBe(31));
    expect(second.result.current.weather.temperature).toBe(31);
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it("forgets the location and forecast when turned off", async () => {
    const { result } = renderHook(() => useLocalWeather());
    await act(() => result.current.enable());
    expect(stored()).not.toBeNull();

    act(() => result.current.disable());

    expect(result.current).toMatchObject({ enabled: false, status: "off", weather: null });
    expect(stored()).toBeNull();
  });

  it("drops a forecast that arrives after it was turned off", async () => {
    let finish;
    global.fetch.mockImplementation(() => new Promise((resolve) => (finish = resolve)));
    const { result } = renderHook(() => useLocalWeather());

    act(() => {
      result.current.enable();
    });
    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    act(() => result.current.disable());
    await act(async () => finish({ ok: true, json: () => Promise.resolve(response()) }));

    expect(result.current.status).toBe("off");
    expect(stored()).toBeNull();
  });

  it("follows a change made in another tab", () => {
    const { result } = renderHook(() => useLocalWeather());
    expect(result.current.status).toBe("off");

    seed(60_000);
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
    });
    expect(result.current.status).toBe("ready");
  });
});
