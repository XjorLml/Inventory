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
import {
  GALE_KMH,
  RAIN_SOON_MM,
  RAIN_SOON_PROBABILITY,
  RAIN_SOON_WITHIN_HOURS,
  STORM_WITHIN_HOURS,
  WEATHER_SAMPLES,
  alertHeadline,
  buildForecastUrl,
  describeWeather,
  formatTemperature,
  getRainAlert,
  hourLabel,
  isDaytime,
  parseForecast,
  roundCoordinate,
  sampleWeather,
  upcomingHours,
} from "./weather";

const HOUR = 3_600_000;
// 14:20 in Manila; the forecast's first hour starts at 14:00
const NOW = new Date("2026-12-12T14:20:00+08:00").getTime();
const START = new Date("2026-12-12T14:00:00+08:00").getTime();

// A dry forecast to change one thing at a time
function forecast({ current = {}, hours = {} } = {}) {
  return {
    temperature: 30,
    code: 1,
    isDay: true,
    precipitation: 0,
    wind: 10,
    fetchedAt: NOW,
    ...current,
    hours: Array.from({ length: 24 }, (_, i) => ({
      time: START + i * HOUR,
      probability: 5,
      precipitation: 0,
      code: 1,
      wind: 10,
      ...hours[i],
    })),
  };
}

describe("buildForecastUrl", () => {
  it("rounds the location to about 1 km before it leaves the device", () => {
    const url = new URL(buildForecastUrl({ latitude: 14.599512, longitude: 120.984222 }));
    expect(url.origin + url.pathname).toBe("https://api.open-meteo.com/v1/forecast");
    expect(url.searchParams.get("latitude")).toBe("14.60");
    expect(url.searchParams.get("longitude")).toBe("120.98");
  });

  it("asks for the current weather and the next 24 hours, with unix times", () => {
    const url = new URL(buildForecastUrl({ latitude: -33.8688, longitude: 151.2093 }));
    expect(url.searchParams.get("latitude")).toBe("-33.87");
    expect(url.searchParams.get("current")).toBe(
      "temperature_2m,weather_code,precipitation,wind_speed_10m,is_day",
    );
    expect(url.searchParams.get("hourly")).toBe(
      "precipitation_probability,precipitation,weather_code,wind_speed_10m",
    );
    expect(url.searchParams.get("forecast_hours")).toBe("24");
    expect(url.searchParams.get("timeformat")).toBe("unixtime");
  });

  it("refuses a missing location", () => {
    expect(() => buildForecastUrl({ latitude: undefined, longitude: 120 })).toThrow(TypeError);
  });

  it("rounds to two decimals", () => {
    expect(roundCoordinate(14.5951)).toBe(14.6);
    expect(roundCoordinate(120.9849)).toBe(120.98);
  });
});

describe("parseForecast", () => {
  // The shape Open-Meteo returned for Manila
  const response = {
    utc_offset_seconds: 28800,
    current: {
      time: 1797048900,
      interval: 900,
      temperature_2m: 34.3,
      weather_code: 1,
      precipitation: 0,
      wind_speed_10m: 18.4,
      is_day: 1,
    },
    hourly: {
      time: [1797048000, 1797051600],
      precipitation_probability: [3, 64],
      precipitation: [0, 0.2],
      weather_code: [1, 51],
      wind_speed_10m: [18, 21.5],
    },
  };

  it("keeps what the alerts need, with times in ms and the place's UTC offset", () => {
    expect(parseForecast(response, 123)).toEqual({
      temperature: 34.3,
      code: 1,
      isDay: true,
      precipitation: 0,
      wind: 18.4,
      utcOffset: 28800,
      fetchedAt: 123,
      hours: [
        { time: 1797048000000, probability: 3, precipitation: 0, code: 1, wind: 18 },
        { time: 1797051600000, probability: 64, precipitation: 0.2, code: 51, wind: 21.5 },
      ],
    });
  });

  it("reads is_day 0 as night and fills gaps in the hourly series", () => {
    const night = parseForecast({
      ...response,
      current: { ...response.current, is_day: 0 },
      hourly: { time: [1797048000] },
    });
    expect(night.isDay).toBe(false);
    expect(night.hours[0]).toEqual({
      time: 1797048000000,
      probability: 0,
      precipitation: 0,
      code: null,
      wind: 0,
    });
  });

  it.each([
    ["nothing", undefined],
    ["an error", { error: true, reason: "Latitude must be in range of -90 to 90°." }],
    ["no temperature", { ...response, current: { ...response.current, temperature_2m: null } }],
    ["no hours", { ...response, hourly: {} }],
    ["ISO times", { ...response, hourly: { ...response.hourly, time: ["2026-12-12T14:00"] } }],
  ])("throws on %s", (_, json) => {
    expect(() => parseForecast(json)).toThrow("Unexpected forecast response");
  });
});

describe("describeWeather", () => {
  it.each([
    [0, true, "Clear", Sun],
    [0, false, "Clear", Moon],
    [2, true, "Partly cloudy", CloudSun],
    [1, false, "Partly cloudy", CloudMoon],
    [3, true, "Cloudy", Cloud],
    [45, true, "Fog", CloudFog],
    [53, true, "Drizzle", CloudDrizzle],
    [61, true, "Light rain", CloudRain],
    [63, true, "Rain", CloudRain],
    [65, true, "Heavy rain", CloudRainWind],
    [71, true, "Snow", Snowflake],
    [80, true, "Rain showers", CloudRain],
    [82, true, "Heavy showers", CloudRainWind],
    [95, true, "Thunderstorm", CloudLightning],
    [99, false, "Thunderstorm", CloudLightning],
    [42, true, "Weather", Cloud],
  ])("code %i (day: %s) is %s", (code, isDay, label, Icon) => {
    const described = describeWeather(code, isDay);
    expect(described.label).toBe(label);
    expect(described.Icon).toBe(Icon);
  });

  it("rounds temperatures", () => {
    expect(formatTemperature(26.6)).toBe("27°");
  });
});

describe("getRainAlert", () => {
  it("says nothing about dry weather, or no weather", () => {
    expect(getRainAlert(forecast())).toBeNull();
    expect(getRainAlert(null)).toBeNull();
  });

  describe("storm", () => {
    it("is a thunderstorm now", () => {
      expect(getRainAlert(forecast({ current: { code: 95 } }))).toEqual({
        kind: "storm",
        cause: "thunder",
        inHours: 0,
      });
    });

    it("is gale-force wind now", () => {
      expect(getRainAlert(forecast({ current: { wind: GALE_KMH } }))).toEqual({
        kind: "storm",
        cause: "wind",
        inHours: 0,
      });
      expect(getRainAlert(forecast({ current: { wind: GALE_KMH - 1 } }))).toBeNull();
    });

    it(`looks ${STORM_WITHIN_HOURS} hours ahead`, () => {
      // Slot 3 starts at 17:00, 2h40m from 14:20: "in about 3 hours"
      expect(getRainAlert(forecast({ hours: { 3: { code: 96 } } }))).toEqual({
        kind: "storm",
        cause: "thunder",
        inHours: 3,
      });
      expect(getRainAlert(forecast({ hours: { 12: { wind: 70 } } }))).toEqual({
        kind: "storm",
        cause: "wind",
        inHours: 12,
      });
      expect(getRainAlert(forecast({ hours: { 13: { code: 95 } } }))).toBeNull();
    });

    it("outranks rain that's falling now", () => {
      const alert = getRainAlert(forecast({ current: { code: 63 }, hours: { 2: { code: 95 } } }));
      expect(alert.kind).toBe("storm");
    });
  });

  describe("raining", () => {
    it("is a rain, drizzle or shower code now", () => {
      for (const code of [51, 61, 65, 80, 82]) {
        expect(getRainAlert(forecast({ current: { code } }))).toEqual({ kind: "raining", inHours: 0 });
      }
    });

    it("is rain in the last 15 minutes, whatever the code", () => {
      expect(getRainAlert(forecast({ current: { precipitation: 0.1 } })).kind).toBe("raining");
      expect(getRainAlert(forecast({ current: { precipitation: 0.05 } }))).toBeNull();
    });
  });

  describe("rain soon", () => {
    const likely = { probability: RAIN_SOON_PROBABILITY, precipitation: RAIN_SOON_MM };

    it(`is likely rain within ${RAIN_SOON_WITHIN_HOURS} hours`, () => {
      expect(getRainAlert(forecast({ hours: { 2: likely } }))).toEqual({
        kind: "rain-soon",
        inHours: 2,
      });
      expect(getRainAlert(forecast({ hours: { 6: likely } }))).toEqual({
        kind: "rain-soon",
        inHours: 6,
      });
      expect(getRainAlert(forecast({ hours: { 7: likely } }))).toBeNull();
    });

    it("needs the chance to be high enough", () => {
      const unlikely = { ...likely, probability: RAIN_SOON_PROBABILITY - 1 };
      expect(getRainAlert(forecast({ hours: { 2: unlikely } }))).toBeNull();
    });

    it("needs enough rain, or a rain code", () => {
      const trace = { probability: 80, precipitation: RAIN_SOON_MM - 0.1 };
      expect(getRainAlert(forecast({ hours: { 2: trace } }))).toBeNull();
      expect(getRainAlert(forecast({ hours: { 2: { ...trace, code: 80 } } })).kind).toBe(
        "rain-soon",
      );
    });

    it("counts the hour we're in as soon", () => {
      expect(getRainAlert(forecast({ hours: { 0: likely } }))).toEqual({
        kind: "rain-soon",
        inHours: 0,
      });
    });

    it("skips hours that are over", () => {
      // An hour-old forecast: its first slot (14:00) ended at 15:00
      const later = NOW + 50 * 60_000;
      expect(getRainAlert(forecast({ hours: { 0: likely } }), later)).toBeNull();
    });
  });
});

describe("alertHeadline", () => {
  it.each([
    [{ kind: "storm", cause: "thunder", inHours: 0 }, "Storm weather near you"],
    [{ kind: "storm", cause: "wind", inHours: 0 }, "Storm weather near you"],
    [{ kind: "storm", cause: "thunder", inHours: 3 }, "Thunderstorms likely in about 3 hours"],
    [{ kind: "storm", cause: "wind", inHours: 1 }, "Strong winds likely within the hour"],
    [{ kind: "raining", inHours: 0 }, "It's raining near you"],
    [{ kind: "rain-soon", inHours: 0 }, "Rain likely within the hour"],
    [{ kind: "rain-soon", inHours: 2 }, "Rain likely in about 2 hours"],
  ])("%o reads %s", (alert, headline) => {
    expect(alertHeadline(alert)).toBe(headline);
  });
});

describe("upcomingHours", () => {
  it("starts with the hour we're in", () => {
    const hours = upcomingHours(forecast(), 3);
    expect(hours.map((h) => h.inHours)).toEqual([0, 1, 2]);
    expect(hours[0].time).toBe(START);
  });

  it("drops hours that are over", () => {
    const later = NOW + 50 * 60_000; // 15:10
    expect(upcomingHours(forecast(), 2, later).map((h) => h.time)).toEqual([
      START + HOUR,
      START + 2 * HOUR,
    ]);
  });
});

describe("hourLabel and isDaytime", () => {
  const MANILA = 8 * 3600;
  const at = (iso) => new Date(iso).getTime();

  it("prints the hour at the forecast's place", () => {
    expect(hourLabel(at("2026-12-12T15:00:00+08:00"), MANILA)).toBe("3 PM");
    expect(hourLabel(at("2026-12-12T00:00:00+08:00"), MANILA)).toBe("12 AM");
    expect(hourLabel(at("2026-12-12T12:00:00+08:00"), MANILA)).toBe("12 PM");
    expect(hourLabel(at("2026-12-12T09:00:00+08:00"), MANILA)).toBe("9 AM");
    // The same moment in UTC
    expect(hourLabel(at("2026-12-12T15:00:00+08:00"), 0)).toBe("7 AM");
  });

  it("calls 6 AM to 6 PM daytime", () => {
    expect(isDaytime(at("2026-12-12T06:00:00+08:00"), MANILA)).toBe(true);
    expect(isDaytime(at("2026-12-12T17:00:00+08:00"), MANILA)).toBe(true);
    expect(isDaytime(at("2026-12-12T18:00:00+08:00"), MANILA)).toBe(false);
    expect(isDaytime(at("2026-12-12T02:00:00+08:00"), MANILA)).toBe(false);
  });
});

describe("sampleWeather", () => {
  it("is a Manila forecast", () => {
    expect(sampleWeather("clear", NOW).utcOffset).toBe(8 * 3600);
  });

  it("makes each preview's alert", () => {
    const kinds = WEATHER_SAMPLES.map((kind) => getRainAlert(sampleWeather(kind, NOW))?.kind);
    expect(kinds).toEqual([undefined, "rain-soon", "raining", "storm"]);
    expect(getRainAlert(sampleWeather("rain-soon", NOW)).inHours).toBe(2);
  });
});
