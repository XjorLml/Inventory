import {
  RAIN_SOON_PROBABILITY,
  describeWeather,
  hourLabel,
  isDaytime,
  isRainCode,
  isStormCode,
  upcomingHours,
} from "@/lib/weather";
import { cn } from "@/lib/utils";

const HOURS = 6;

/**
 * The hour we're in and the next five: an icon and the chance of rain,
 * amber for storms and blue for likely rain. Made for the rainy-night card.
 */
export default function ForecastStrip({ weather, className }) {
  const hours = upcomingHours(weather, HOURS);
  if (hours.length === 0) return null;

  return (
    <ol
      aria-label="The next few hours"
      className={cn("grid grid-cols-6 rounded-xl bg-white/5 px-1 py-2.5", className)}
    >
      {hours.map((slot) => {
        const now = slot.inHours === 0;
        // "Now" shows what's happening, not the hour's forecast
        const code = now ? weather.code : slot.code;
        const isDay = now ? weather.isDay : isDaytime(slot.time, weather.utcOffset);
        const { label, Icon } = describeWeather(code, isDay);
        const storm = isStormCode(code);
        const wet = storm || isRainCode(code) || slot.probability >= RAIN_SOON_PROBABILITY;
        const tone = storm ? "text-warning" : wet ? "text-rain" : "text-muted-foreground";
        const time = now ? "Now" : hourLabel(slot.time, weather.utcOffset);
        const chance = Math.round(slot.probability);

        return (
          <li key={slot.time} className="flex flex-col items-center gap-1 text-xs">
            <span
              aria-hidden="true"
              className={now ? "font-semibold text-foreground" : "text-muted-foreground"}
            >
              {time}
            </span>
            <Icon size={20} aria-hidden="true" className={tone} />
            <span aria-hidden="true" className={cn("font-semibold tabular-nums", tone)}>
              {chance}%
            </span>
            <span className="sr-only">
              {time}: {label}, {chance}% chance of rain
            </span>
          </li>
        );
      })}
    </ol>
  );
}
