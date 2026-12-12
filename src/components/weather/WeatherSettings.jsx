"use client";

import { useId } from "react";
import { CloudSun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useLocalWeather } from "@/lib/local-weather";
import { WEATHER_CREDIT, describeWeather, formatTemperature } from "@/lib/weather";

const timeOf = (ms) =>
  new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(ms);

function statusText({ status, reason, weather }) {
  switch (status) {
    case "locating":
      return "Finding your location…";
    case "loading":
      return "Getting the forecast…";
    case "ready": {
      const { label } = describeWeather(weather.code, weather.isDay);
      return `${label} · ${formatTemperature(weather.temperature)} · checked ${timeOf(weather.fetchedAt)}`;
    }
    case "denied":
      return "Location is blocked for this site. Allow it in your browser's site settings, then try again.";
    case "unavailable":
      return "This browser can't share your location.";
    case "error":
      return reason === "location" ? "Couldn't find your location." : "Couldn't get the weather.";
    default:
      return "Off. Alerts follow the rainy season calendar.";
  }
}

/** Settings → Local weather: the one place Pantry asks for a location. */
export default function WeatherSettings() {
  const state = useLocalWeather();
  const id = useId();
  const statusId = `${id}-status`;
  const { Icon } =
    state.status === "ready"
      ? describeWeather(state.weather.code, state.weather.isDay)
      : { Icon: CloudSun };
  const canRetry = state.status === "error" || state.status === "denied";

  return (
    <div className="rounded-card border bg-card shadow-card">
      <div className="flex items-start gap-3 p-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rain-soft text-rain">
          <Icon size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <label htmlFor={id} className="block font-medium">
            Use my location
          </label>
          <p id={statusId} aria-live="polite" className="text-sm text-muted-foreground">
            {statusText(state)}
          </p>
          {canRetry && (
            <Button variant="outline" size="sm" className="mt-2" onClick={state.retry}>
              Try again
            </Button>
          )}
        </div>
        <Switch
          id={id}
          checked={state.enabled}
          onCheckedChange={(on) => (on ? state.enable() : state.disable())}
          aria-describedby={statusId}
          className="mt-1.5"
        />
      </div>
      <div className="border-t p-4 text-sm text-muted-foreground">
        <p>
          Your location is rounded to about 1 km and sent only to Open-Meteo for the forecast.
          It&apos;s kept in this browser, not in your account. Turning this off forgets it.
        </p>
        <a
          href={WEATHER_CREDIT.href}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-block rounded-sm font-medium text-rain underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/60"
        >
          {WEATHER_CREDIT.label}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}
