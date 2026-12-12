import { WEATHER_CREDIT, describeWeather, formatTemperature } from "@/lib/weather";
import { cn } from "@/lib/utils";

/**
 * "Light rain · 27°", with Open-Meteo credited beside it (its licence asks
 * for that wherever its data shows). Inline, so it fits in a line of text.
 */
export default function WeatherChip({ weather, className }) {
  const { label, Icon } = describeWeather(weather.code, weather.isDay);
  const temperature = Math.round(weather.temperature);
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-x-1.5", className)}>
      <Icon size={16} aria-hidden="true" className="shrink-0 text-rain" />
      <span aria-hidden="true">
        {label} · <span className="tabular-nums">{formatTemperature(weather.temperature)}</span>
      </span>
      <span className="sr-only">
        Weather near you: {label}, {temperature} degrees.
      </span>
      {/* Reads as a caption when the header is too narrow and it wraps */}
      <span className="text-xs">
        <span aria-hidden="true">via </span>
        <a
          href={WEATHER_CREDIT.href}
          target="_blank"
          rel="noreferrer"
          aria-label={`${WEATHER_CREDIT.label} (opens in a new tab)`}
          className="rounded-sm underline decoration-muted-foreground/50 underline-offset-2 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/60"
        >
          Open-Meteo
        </a>
      </span>
    </span>
  );
}
