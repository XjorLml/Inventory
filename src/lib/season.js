// The Philippine rainy season (habagat): June to October. "before" covers the
// lead-up weeks, when it's worth stocking up. Dates are taken in Manila time,
// so a server running in UTC agrees with the people using the app.

export const SEASON = {
  startMonth: 6, // June
  endMonth: 10, // October (inclusive); the season must not span New Year
  leadWeeks: 8,
  timeZone: "Asia/Manila",
};

export const SEASON_STATUSES = ["before", "during", "off"];

// Used when NEXT_PUBLIC_SEASON_PREVIEW forces "before", so previews have a countdown
const PREVIEW_DAYS_UNTIL_START = 35;

const DAY_MS = 86_400_000;

function localDay(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  return Date.UTC(get("year"), get("month") - 1, get("day")) / DAY_MS;
}

// Month may overflow (13 = January next year); Date.UTC handles that
const dayOf = (year, month, day) => Date.UTC(year, month - 1, day) / DAY_MS;

/** Development and screenshots only: force a status with NEXT_PUBLIC_SEASON_PREVIEW. */
function previewStatus() {
  if (process.env.NODE_ENV === "production") return null;
  const forced = process.env.NEXT_PUBLIC_SEASON_PREVIEW;
  return SEASON_STATUSES.includes(forced) ? forced : null;
}

/**
 * { status: "before" | "during" | "off", daysUntilStart, weeksUntilStart }
 * daysUntilStart and weeksUntilStart are null during the season.
 */
export function getSeason(date = new Date(), config = SEASON) {
  const forced = previewStatus();
  if (forced === "during") return { status: "during", daysUntilStart: null, weeksUntilStart: null };
  if (forced === "before") {
    return {
      status: "before",
      daysUntilStart: PREVIEW_DAYS_UNTIL_START,
      weeksUntilStart: Math.ceil(PREVIEW_DAYS_UNTIL_START / 7),
    };
  }

  const today = localDay(date, config.timeZone);
  const year = new Date(today * DAY_MS).getUTCFullYear();
  const start = dayOf(year, config.startMonth, 1);
  const end = dayOf(year, config.endMonth + 1, 1) - 1;

  if (!forced && today >= start && today <= end) {
    return { status: "during", daysUntilStart: null, weeksUntilStart: null };
  }

  const nextStart = today < start ? start : dayOf(year + 1, config.startMonth, 1);
  const daysUntilStart = nextStart - today;
  const status = forced ?? (daysUntilStart <= config.leadWeeks * 7 ? "before" : "off");
  return { status, daysUntilStart, weeksUntilStart: Math.ceil(daysUntilStart / 7) };
}

export function getSeasonStatus(date = new Date(), config = SEASON) {
  return getSeason(date, config).status;
}

/**
 * A short line for a season from getSeason: "It's rainy season",
 * "Rainy season starts in 5 weeks", "Rainy season starts this week",
 * or null when the season is off.
 */
export function seasonHeadline({ status, weeksUntilStart }) {
  if (status === "during") return "It's rainy season";
  if (status === "before") {
    return weeksUntilStart <= 1
      ? "Rainy season starts this week"
      : `Rainy season starts in ${weeksUntilStart} weeks`;
  }
  return null;
}

const DAYS_PER_MONTH = 30.44;

/**
 * The off-season line: "Rainy season is about 6 months away" (never less
 * than 2 months, since the lead-up weeks are "before"). Falls back to
 * seasonHeadline for the other statuses.
 */
export function seasonCountdown(season) {
  if (season.status !== "off") return seasonHeadline(season);
  const days = season.daysUntilStart ?? (season.weeksUntilStart ?? 0) * 7;
  const months = Math.max(2, Math.round(days / DAYS_PER_MONTH));
  return `Rainy season is about ${months} months away`;
}
