// Live weather from Open-Meteo (https://open-meteo.com). Its free API is for
// non-commercial use, under CC BY 4.0: show WEATHER_CREDIT next to anything
// made from its data. Everything here is pure; the browser side (location,
// fetching, caching) is in lib/local-weather.

import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudRainWind,
  CloudSun,
  Moon,
  Snowflake,
  Sun,
} from "lucide-react";

export const FORECAST_ENDPOINT = "https://api.open-meteo.com/v1/forecast";
export const WEATHER_CREDIT = {
  label: "Weather data by Open-Meteo.com",
  href: "https://open-meteo.com/",
};

const HOUR_MS = 3_600_000;
const FORECAST_HOURS = 24;

// When the weather is worth a heads-up
export const STORM_WITHIN_HOURS = 12;
export const GALE_KMH = 62; // sustained wind; PAGASA's Signal No. 2 starts here
export const RAINING_MM = 0.1; // rain in the last 15 minutes
export const RAIN_SOON_WITHIN_HOURS = 6;
export const RAIN_SOON_PROBABILITY = 60; // %
export const RAIN_SOON_MM = 0.5; // in the hour

/** About 1 km: as precise as a forecast needs, and no more. */
export const roundCoordinate = (value) => Math.round(value * 100) / 100;

export function buildForecastUrl({ latitude, longitude }) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new TypeError("A forecast needs a latitude and longitude");
  }
  const params = new URLSearchParams({
    latitude: roundCoordinate(latitude).toFixed(2),
    longitude: roundCoordinate(longitude).toFixed(2),
    current: "temperature_2m,weather_code,precipitation,wind_speed_10m,is_day",
    hourly: "precipitation_probability,precipitation,weather_code,wind_speed_10m",
    forecast_hours: String(FORECAST_HOURS),
    timeformat: "unixtime",
    timezone: "auto",
  });
  return `${FORECAST_ENDPOINT}?${params}`;
}

const number = (value) => (typeof value === "number" && Number.isFinite(value) ? value : null);

/**
 * The parts of an Open-Meteo response the app uses. Times are in ms; the
 * first hour is the one we're in; utcOffset (seconds) is the forecast
 * place's, for showing its hours. Throws when the response isn't a forecast.
 */
export function parseForecast(json, fetchedAt = Date.now()) {
  const current = json?.current;
  const hourly = json?.hourly;
  if (
    number(current?.temperature_2m) === null ||
    number(current?.weather_code) === null ||
    !Array.isArray(hourly?.time) ||
    !hourly.time.every((t) => number(t) !== null)
  ) {
    throw new Error("Unexpected forecast response");
  }
  const at = (series, i) => number(hourly[series]?.[i]);
  return {
    temperature: current.temperature_2m,
    code: current.weather_code,
    isDay: current.is_day !== 0,
    precipitation: number(current.precipitation) ?? 0,
    wind: number(current.wind_speed_10m) ?? 0,
    hours: hourly.time.map((time, i) => ({
      time: time * 1000,
      probability: at("precipitation_probability", i) ?? 0,
      precipitation: at("precipitation", i) ?? 0,
      code: at("weather_code", i),
      wind: at("wind_speed_10m", i) ?? 0,
    })),
    utcOffset: number(json.utc_offset_seconds) ?? 0,
    fetchedAt,
  };
}

// WMO weather codes, as Open-Meteo uses them
const between = (code, low, high) => code >= low && code <= high;
export const isStormCode = (code) => between(code, 95, 99);
export const isRainCode = (code) => between(code, 51, 67) || between(code, 80, 82);

/** A short label and a Lucide icon for a weather code. */
export function describeWeather(code, isDay = true) {
  if (code === 0) return { label: "Clear", Icon: isDay ? Sun : Moon };
  if (code === 1 || code === 2) return { label: "Partly cloudy", Icon: isDay ? CloudSun : CloudMoon };
  if (code === 3) return { label: "Cloudy", Icon: Cloud };
  if (code === 45 || code === 48) return { label: "Fog", Icon: CloudFog };
  if (between(code, 51, 57)) return { label: "Drizzle", Icon: CloudDrizzle };
  if (code === 61 || code === 66) return { label: "Light rain", Icon: CloudRain };
  if (code === 63) return { label: "Rain", Icon: CloudRain };
  if (code === 65 || code === 67) return { label: "Heavy rain", Icon: CloudRainWind };
  if (between(code, 71, 77) || code === 85 || code === 86) return { label: "Snow", Icon: Snowflake };
  if (code === 80 || code === 81) return { label: "Rain showers", Icon: CloudRain };
  if (code === 82) return { label: "Heavy showers", Icon: CloudRainWind };
  if (isStormCode(code)) return { label: "Thunderstorm", Icon: CloudLightning };
  return { label: "Weather", Icon: Cloud };
}

export const formatTemperature = (celsius) => `${Math.round(celsius)}°`;

// Hours from now until an hourly slot starts; 0 for the slot we're in
const hoursUntil = (slot, now) => Math.max(0, Math.ceil((slot.time - now) / HOUR_MS));

/** The hour we're in, then the ones after it: [{ ...slot, inHours }]. */
export function upcomingHours(weather, count = Infinity, now = weather.fetchedAt) {
  return weather.hours
    .filter((slot) => slot.time + HOUR_MS > now)
    .slice(0, count)
    .map((slot) => ({ ...slot, inHours: hoursUntil(slot, now) }));
}

// The hour of day at the forecast's place. Worked out by hand rather than
// with Intl, so the server and the browser always print the same thing.
const localHour = (time, utcOffset = 0) => new Date(time + utcOffset * 1000).getUTCHours();

/** "3 PM", at the forecast's place. */
export function hourLabel(time, utcOffset = 0) {
  const hour = localHour(time, utcOffset);
  return `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;
}

/** Roughly daylight (6 AM to 6 PM) at the forecast's place, for day or night icons. */
export function isDaytime(time, utcOffset = 0) {
  const hour = localHour(time, utcOffset);
  return hour >= 6 && hour < 18;
}

/**
 * The heads-up the weather calls for, if any, most serious first:
 * - { kind: "storm", cause: "thunder" | "wind", inHours }: a thunderstorm,
 *   or gale-force wind, now or within STORM_WITHIN_HOURS.
 * - { kind: "raining", inHours: 0 }: rain, drizzle or showers right now.
 * - { kind: "rain-soon", inHours }: rain likely within RAIN_SOON_WITHIN_HOURS.
 * null when there's nothing to say, or no weather.
 */
export function getRainAlert(weather, now = weather?.fetchedAt ?? Date.now()) {
  if (!weather) return null;
  const upcoming = upcomingHours(weather, Infinity, now);

  if (isStormCode(weather.code)) return { kind: "storm", cause: "thunder", inHours: 0 };
  if (weather.wind >= GALE_KMH) return { kind: "storm", cause: "wind", inHours: 0 };
  const storm = upcoming.find(
    (slot) =>
      slot.inHours <= STORM_WITHIN_HOURS && (isStormCode(slot.code) || slot.wind >= GALE_KMH),
  );
  if (storm) {
    return { kind: "storm", cause: isStormCode(storm.code) ? "thunder" : "wind", inHours: storm.inHours };
  }

  if (isRainCode(weather.code) || weather.precipitation >= RAINING_MM) {
    return { kind: "raining", inHours: 0 };
  }

  const rain = upcoming.find(
    (slot) =>
      slot.inHours <= RAIN_SOON_WITHIN_HOURS &&
      slot.probability >= RAIN_SOON_PROBABILITY &&
      (slot.precipitation >= RAIN_SOON_MM || isRainCode(slot.code) || isStormCode(slot.code)),
  );
  if (rain) return { kind: "rain-soon", inHours: rain.inHours };

  return null;
}

const soon = (what, hours) =>
  hours <= 1 ? `${what} within the hour` : `${what} in about ${hours} hours`;

/** "Storm weather near you", "It's raining near you", "Rain likely in about 2 hours"... */
export function alertHeadline(alert) {
  if (alert.kind === "storm") {
    if (alert.inHours === 0) return "Storm weather near you";
    return soon(alert.cause === "wind" ? "Strong winds likely" : "Thunderstorms likely", alert.inHours);
  }
  if (alert.kind === "raining") return "It's raining near you";
  return soon("Rain likely", alert.inHours);
}

export const WEATHER_SAMPLES = ["clear", "rain-soon", "raining", "storm"];

/**
 * A made-up Manila forecast for previews and tests: "clear", "rain-soon"
 * (rain in about 2 hours), "raining" or "storm" (a thunderstorm now).
 */
export function sampleWeather(kind, now = Date.now(), { isDay = true } = {}) {
  const start = Math.floor(now / HOUR_MS) * HOUR_MS;
  const hours = Array.from({ length: FORECAST_HOURS }, (_, i) => ({
    time: start + i * HOUR_MS,
    probability: 10,
    precipitation: 0,
    code: 2,
    wind: 12,
  }));
  // Change the hours from..to (inclusive)
  const set = (from, to, slot) => {
    for (let i = from; i <= to; i++) hours[i] = { ...hours[i], ...slot };
  };
  const base = {
    temperature: 31,
    code: 1,
    isDay,
    precipitation: 0,
    wind: 12,
    hours,
    utcOffset: 8 * 3600,
    fetchedAt: now,
  };

  if (kind === "rain-soon") {
    set(0, 1, { probability: 30, code: 3 });
    set(2, 2, { probability: 80, precipitation: 2.4, code: 63 });
    set(3, 3, { probability: 90, precipitation: 6.2, code: 65 });
    set(4, 5, { probability: 60, precipitation: 0.8, code: 61 });
    return { ...base, temperature: 29, code: 3 };
  }
  if (kind === "raining") {
    set(0, 1, { probability: 90, precipitation: 3.1, code: 63 });
    set(2, 3, { probability: 70, precipitation: 1.2, code: 61 });
    set(4, 5, { probability: 40, code: 3 });
    return { ...base, temperature: 26, code: 63, precipitation: 0.8 };
  }
  if (kind === "storm") {
    set(0, 2, { probability: 95, precipitation: 8.5, code: 95, wind: 48 });
    set(3, 4, { probability: 85, precipitation: 4.0, code: 65, wind: 36 });
    set(5, 5, { probability: 60, precipitation: 1.0, code: 61 });
    return { ...base, temperature: 25, code: 95, precipitation: 2.6, wind: 48 };
  }
  return base;
}
