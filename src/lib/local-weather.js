// The weather where the person is, for the rain alerts. Off until they turn
// it on in Settings, which is the only place the browser asks for their
// location. Coordinates are rounded to about 1 km, kept in this browser
// (localStorage) and sent only to Open-Meteo for a forecast; never to Pantry's
// own servers. One store for the page, so every screen shares one request.

import { useEffect, useSyncExternalStore } from "react";
import {
  WEATHER_SAMPLES,
  buildForecastUrl,
  getRainAlert,
  parseForecast,
  roundCoordinate,
  sampleWeather,
} from "./weather";

export const STORAGE_KEY = "pantry-weather";
const CHANGE_EVENT = "pantry-weather-change";

export const REFRESH_AFTER_MS = 30 * 60_000; // a forecast this old is fetched again
export const SHOW_FOR_MS = 3 * 3_600_000; // and one this old isn't shown at all
const LOCATE_OPTIONS = { enableHighAccuracy: false, timeout: 10_000, maximumAge: 30 * 60_000 };
const PERMISSION_DENIED = 1; // GeolocationPositionError.PERMISSION_DENIED

/**
 * status: off | locating | loading | ready | denied | unavailable | error
 * (reason: "location" or "weather" for error). enabled is what the switch
 * in Settings shows; weather and alert are set when status is ready.
 */
const OFF = Object.freeze({ enabled: false, status: "off", weather: null, alert: null });
const pending = (status) => ({ enabled: true, status, weather: null, alert: null });
const ready = (weather, now = Date.now()) => ({
  enabled: true,
  status: "ready",
  weather,
  alert: getRainAlert(weather, now),
});

let snapshot = null; // what useLocalWeather returns; null until first read
let inflight = null; // the request in progress, shared by every screen
let generation = 0; // bumped on enable and disable, so a stale request can't land

/** Development and screenshots only: a made-up forecast, with NEXT_PUBLIC_WEATHER_PREVIEW. */
function previewKind() {
  if (process.env.NODE_ENV === "production") return null;
  const kind = process.env.NEXT_PUBLIC_WEATHER_PREVIEW;
  return WEATHER_SAMPLES.includes(kind) ? kind : null;
}

function readStored() {
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    const { latitude, longitude } = value?.coords ?? {};
    if (!value?.enabled || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
    const { forecast } = value;
    const valid =
      Number.isFinite(forecast?.fetchedAt) &&
      Number.isFinite(forecast?.utcOffset) &&
      Array.isArray(forecast?.hours);
    return { coords: { latitude, longitude }, forecast: valid ? forecast : null };
  } catch {
    return null;
  }
}

function writeStored(value) {
  try {
    if (value) window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ enabled: true, ...value }));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Private mode: the setting just won't outlive the page
  }
}

const showable = (forecast, now = Date.now()) =>
  forecast && now - forecast.fetchedAt < SHOW_FOR_MS ? forecast : null;

function fromStorage() {
  const stored = readStored();
  if (!stored) return OFF;
  const now = Date.now();
  const forecast = showable(stored.forecast, now);
  return forecast ? ready(forecast, now) : pending("loading");
}

function getSnapshot() {
  if (snapshot === null) {
    const kind = previewKind();
    if (kind) {
      const now = Date.now();
      const hour = new Date(now).getHours();
      snapshot = ready(sampleWeather(kind, now, { isDay: hour >= 6 && hour < 18 }), now);
    } else {
      snapshot = fromStorage();
    }
  }
  return snapshot;
}

const onServer = () => OFF;

function set(next) {
  snapshot = next;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange) {
  // Turned on or off in another tab
  const onStorage = (event) => {
    if (event.key !== null && event.key !== STORAGE_KEY) return;
    snapshot = null;
    onChange();
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function locate() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          latitude: roundCoordinate(coords.latitude),
          longitude: roundCoordinate(coords.longitude),
        }),
      reject,
      LOCATE_OPTIONS,
    );
  });
}

async function permissionState() {
  try {
    const status = await navigator.permissions?.query({ name: "geolocation" });
    return status?.state ?? "prompt";
  } catch {
    return "prompt";
  }
}

async function fetchForecast(coords) {
  const response = await fetch(buildForecastUrl(coords), {
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
  if (!response.ok) throw new Error(`Forecast request failed (${response.status})`);
  return parseForecast(await response.json());
}

// Fetch and store a forecast; on failure keep one that's still fit to show
async function load(coords, run) {
  try {
    const weather = await fetchForecast(coords);
    if (run !== generation) return;
    writeStored({ coords, forecast: weather });
    set(ready(weather));
  } catch {
    if (run !== generation) return;
    const kept = showable(snapshot?.weather);
    set(kept ? ready(kept) : { ...pending("error"), reason: "weather" });
  }
}

function track(run, promise) {
  inflight = promise.finally(() => {
    if (run === generation) inflight = null;
  });
  return inflight;
}

/** Ask for the location (the browser prompts the first time) and get a forecast. */
export function enable() {
  if (previewKind()) return Promise.resolve();
  const run = ++generation;
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    set({ ...OFF, status: "unavailable" });
    return Promise.resolve();
  }
  set(pending("locating"));
  return track(
    run,
    (async () => {
      let coords;
      try {
        coords = await locate();
      } catch (error) {
        if (run !== generation) return;
        set(
          error?.code === PERMISSION_DENIED
            ? { ...OFF, status: "denied" }
            : { ...OFF, status: "error", reason: "location" },
        );
        return;
      }
      if (run !== generation) return;
      writeStored({ coords, forecast: null });
      set(pending("loading"));
      await load(coords, run);
    })(),
  );
}

/**
 * Fetch a new forecast when the last one is old (or always, with force).
 * Finds the location again only when the browser already allows it, so this
 * never prompts; otherwise it uses the last place.
 */
export function refresh({ force = false } = {}) {
  if (previewKind()) return Promise.resolve();
  if (inflight) return inflight;
  const stored = readStored();
  if (!stored) return Promise.resolve();
  const age = stored.forecast ? Date.now() - stored.forecast.fetchedAt : Infinity;
  if (!force && age < REFRESH_AFTER_MS) return Promise.resolve();

  const run = generation;
  return track(
    run,
    (async () => {
      let coords = stored.coords;
      const permission = await permissionState();
      if (run !== generation) return;
      if (permission === "denied") {
        // Blocked in the browser since it was turned on: stop using the location
        writeStored(null);
        set({ ...OFF, status: "denied" });
        return;
      }
      if (permission === "granted" && navigator.geolocation) {
        try {
          coords = await locate();
        } catch {
          // Keep the last place
        }
        if (run !== generation) return;
      }
      if (getSnapshot().status !== "ready") set(pending("loading"));
      await load(coords, run);
    })(),
  );
}

/** Try again after an error: a new forecast, or asking for the location again. */
export function retry() {
  return readStored() ? refresh({ force: true }) : enable();
}

/** Turn it off and forget the location and forecast. */
export function disable() {
  if (previewKind()) return;
  generation++;
  inflight = null;
  writeStored(null);
  set(OFF);
}

/** Tests: start from nothing. */
export function resetLocalWeather() {
  generation++;
  inflight = null;
  snapshot = null;
  writeStored(null);
}

/**
 * { enabled, status, weather, alert, reason, enable, disable, retry }.
 * Off on the server and until hydrated. Refreshes an old forecast on mount
 * and when the tab comes back into view.
 */
export function useLocalWeather() {
  const state = useSyncExternalStore(subscribe, getSnapshot, onServer);

  useEffect(() => {
    refresh();
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  return { ...state, enable, disable, retry };
}
