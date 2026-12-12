import { SEASON, getSeason, getSeasonStatus, seasonCountdown, seasonHeadline } from "./season";

// Noon in Manila (UTC+8) on the given day
const manila = (iso) => new Date(`${iso}T12:00:00+08:00`);

describe("getSeasonStatus", () => {
  const originalEnv = process.env;
  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.NEXT_PUBLIC_SEASON_PREVIEW;
  });
  afterAll(() => {
    process.env = originalEnv;
  });

  it.each([
    ["2026-06-01", "during"],
    ["2026-08-15", "during"],
    ["2026-10-31", "during"],
    ["2026-11-01", "off"],
    ["2026-12-12", "off"],
    ["2027-01-15", "off"],
    ["2026-04-05", "off"], // 57 days before June 1
    ["2026-04-06", "before"], // exactly 8 weeks before
    ["2026-05-31", "before"],
  ])("%s is %s", (day, status) => {
    expect(getSeasonStatus(manila(day))).toBe(status);
  });

  it("uses Manila time, not the server's clock", () => {
    // 20:00 UTC on 31 May is already 04:00 on 1 June in Manila
    expect(getSeasonStatus(new Date("2026-05-31T20:00:00Z"))).toBe("during");
    // 15:00 UTC on 31 October is 23:00 in Manila, still in season
    expect(getSeasonStatus(new Date("2026-10-31T15:00:00Z"))).toBe("during");
    expect(getSeasonStatus(new Date("2026-10-31T16:00:00Z"))).toBe("off");
  });

  it("counts down to the start of the season", () => {
    expect(getSeason(manila("2026-05-04"))).toEqual({
      status: "before",
      daysUntilStart: 28,
      weeksUntilStart: 4,
    });
    expect(getSeason(manila("2026-05-30")).weeksUntilStart).toBe(1);
  });

  it("counts down to next year's season after this one ends", () => {
    const { status, daysUntilStart } = getSeason(manila("2026-12-12"));
    expect(status).toBe("off");
    expect(daysUntilStart).toBe(171);
  });

  it("has no countdown during the season", () => {
    expect(getSeason(manila("2026-07-01"))).toEqual({
      status: "during",
      daysUntilStart: null,
      weeksUntilStart: null,
    });
  });

  it("accepts a different configuration", () => {
    const config = { ...SEASON, startMonth: 7, endMonth: 9, leadWeeks: 2 };
    expect(getSeasonStatus(manila("2026-06-20"), config)).toBe("before");
    expect(getSeasonStatus(manila("2026-06-01"), config)).toBe("off");
    expect(getSeasonStatus(manila("2026-10-01"), config)).toBe("off");
  });

  describe("NEXT_PUBLIC_SEASON_PREVIEW", () => {
    it("forces a status outside production", () => {
      process.env.NEXT_PUBLIC_SEASON_PREVIEW = "during";
      expect(getSeasonStatus(manila("2026-12-12"))).toBe("during");

      process.env.NEXT_PUBLIC_SEASON_PREVIEW = "off";
      expect(getSeasonStatus(manila("2026-07-01"))).toBe("off");
    });

    it("gives forced 'before' a countdown for preview copy", () => {
      process.env.NEXT_PUBLIC_SEASON_PREVIEW = "before";
      expect(getSeason(manila("2026-12-12"))).toEqual({
        status: "before",
        daysUntilStart: 35,
        weeksUntilStart: 5,
      });
    });

    it("is ignored in production and when invalid", () => {
      process.env.NEXT_PUBLIC_SEASON_PREVIEW = "during";
      process.env.NODE_ENV = "production";
      expect(getSeasonStatus(manila("2026-12-12"))).toBe("off");

      process.env.NODE_ENV = "test";
      process.env.NEXT_PUBLIC_SEASON_PREVIEW = "monsoon";
      expect(getSeasonStatus(manila("2026-12-12"))).toBe("off");
    });
  });
});

describe("seasonHeadline", () => {
  it("names the season while it lasts", () => {
    expect(seasonHeadline({ status: "during", weeksUntilStart: null })).toBe("It's rainy season");
  });

  it("counts down in weeks before it starts", () => {
    expect(seasonHeadline({ status: "before", weeksUntilStart: 5 })).toBe(
      "Rainy season starts in 5 weeks",
    );
    expect(seasonHeadline({ status: "before", weeksUntilStart: 1 })).toBe(
      "Rainy season starts this week",
    );
  });

  it("says nothing in the off season", () => {
    expect(seasonHeadline({ status: "off", weeksUntilStart: 20 })).toBeNull();
  });
});

describe("seasonCountdown", () => {
  it("counts down in months in the off season", () => {
    // 12 December to 1 June is 171 days
    expect(seasonCountdown(getSeason(manila("2026-12-12")))).toBe(
      "Rainy season is about 6 months away",
    );
    expect(seasonCountdown({ status: "off", daysUntilStart: 60, weeksUntilStart: 9 })).toBe(
      "Rainy season is about 2 months away",
    );
  });

  it("uses the season headline otherwise", () => {
    expect(seasonCountdown({ status: "during", weeksUntilStart: null })).toBe("It's rainy season");
    expect(seasonCountdown({ status: "before", daysUntilStart: 35, weeksUntilStart: 5 })).toBe(
      "Rainy season starts in 5 weeks",
    );
  });
});
