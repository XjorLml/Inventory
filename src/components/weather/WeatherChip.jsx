import { describeWeather, formatTemperature } from "@/lib/weather";
import { cn } from "@/lib/utils";

/** "Light rain · 27°", inline, so it fits in a line of text. */
export default function WeatherChip({ weather, className }) {
  const { label, Icon } = describeWeather(weather.code, weather.isDay);
  const temperature = Math.round(weather.temperature);
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <Icon size={16} aria-hidden="true" className="shrink-0 text-rain" />
      <span aria-hidden="true">
        {label} · <span className="tabular-nums">{formatTemperature(weather.temperature)}</span>
      </span>
      <span className="sr-only">
        Weather near you: {label}, {temperature} degrees.
      </span>
    </span>
  );
}
