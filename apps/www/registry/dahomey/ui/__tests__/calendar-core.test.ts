import { describe, expect, it } from "vitest";
import {
  type CalendarEvent,
  atMinutes,
  availableSlots,
  dayKey,
  dayStart,
  expandEvent,
  expandEvents,
  formatOffset,
  layoutDay,
  layoutSpans,
  minutesOfDay,
  monthGrid,
  moveEvent,
  rangePresets,
  shiftDays,
  skipOccurrence,
  snapMinutes,
  wallTime,
  weekDays,
  weekStartFor,
  zoneOffset,
} from "../calendar/calendar-core";
import { describeRecurrence, formatEventWhen, formatTime, formatWeekRange } from "../calendar/calendar-i18n";

const PARIS = "Europe/Paris";
const NY = "America/New_York";
const COTONOU = "Africa/Porto-Novo";

const at = (iso: string) => new Date(iso);
const ev = (id: string, start: string, end: string, extra: Partial<CalendarEvent> = {}): CalendarEvent => ({
  id,
  title: id,
  start: at(start),
  end: at(end),
  ...extra,
});

describe("date math", () => {
  it("starts the week on Monday in French and Sunday in English", () => {
    expect(weekStartFor("fr")).toBe(1);
    expect(weekStartFor("en")).toBe(0);
    const thu = wallTime(2026, 11, 3, 600, PARIS);
    expect(weekDays(thu, 1, PARIS).map((d) => dayKey(d, PARIS))[0]).toBe("2026-11-30");
    expect(weekDays(thu, 0, PARIS).map((d) => dayKey(d, PARIS))[0]).toBe("2026-11-29");
  });

  it("builds month grids of whole weeks, 6 rows when fixed", () => {
    const dec = wallTime(2026, 11, 15, 0, PARIS);
    const grid = monthGrid(dec, 1, PARIS);
    expect(grid).toHaveLength(5);
    expect(dayKey(grid[0][0], PARIS)).toBe("2026-11-30");
    expect(dayKey(grid[4][6], PARIS)).toBe("2027-01-03");
    expect(monthGrid(dec, 1, PARIS, true)).toHaveLength(6);
    // February 2027 starts on a Monday and has 28 days: exactly four weeks.
    expect(monthGrid(wallTime(2027, 1, 10, 0, PARIS), 1, PARIS)).toHaveLength(4);
  });

  it("reads days and minutes in the display zone", () => {
    const instant = at("2026-12-03T23:30:00Z");
    expect(dayKey(instant, PARIS)).toBe("2026-12-04");
    expect(dayKey(instant, NY)).toBe("2026-12-03");
    expect(minutesOfDay(instant, PARIS)).toBe(30);
    expect(minutesOfDay(instant, NY)).toBe(18 * 60 + 30);
    expect(zoneOffset(instant, COTONOU)).toBe(60);
    expect(formatOffset(60)).toBe("GMT+1");
    expect(formatOffset(-270)).toBe("GMT-4:30");
    expect(formatOffset(0)).toBe("GMT");
  });

  it("snaps to the quarter hour", () => {
    expect(snapMinutes(7)).toBe(0);
    expect(snapMinutes(8)).toBe(15);
    expect(snapMinutes(52, 30)).toBe(60);
  });
});

describe("daylight saving time", () => {
  it("a spring-forward day is 23 hours long, and shifting days keeps the wall clock", () => {
    const day = dayStart(at("2026-03-29T12:00:00Z"), PARIS);
    const next = shiftDays(day, 1, PARIS);
    expect((next.getTime() - day.getTime()) / 3_600_000).toBe(23);
    const nine = atMinutes(at("2026-03-28T12:00:00Z"), 9 * 60, PARIS);
    expect(minutesOfDay(shiftDays(nine, 1, PARIS), PARIS)).toBe(9 * 60);
    expect(minutesOfDay(shiftDays(nine, 7, PARIS), PARIS)).toBe(9 * 60);
  });

  it("a fall-back day is 25 hours long", () => {
    const day = dayStart(at("2026-10-25T12:00:00Z"), PARIS);
    expect((shiftDays(day, 1, PARIS).getTime() - day.getTime()) / 3_600_000).toBe(25);
  });

  it("a wall time skipped by DST moves forward", () => {
    const skipped = wallTime(2026, 2, 29, 2 * 60 + 30, PARIS);
    expect(minutesOfDay(skipped, PARIS)).toBe(3 * 60 + 30);
  });

  it("a weekly 09:00 series stays at 09:00 across the change", () => {
    const series = ev("standup", "2026-03-20T08:00:00Z", "2026-03-20T08:15:00Z", { recurrence: { freq: "weekly" } });
    const occ = expandEvent(series, at("2026-03-01T00:00:00Z"), at("2026-04-15T00:00:00Z"), PARIS);
    expect(occ.map((o) => dayKey(o.start, PARIS))).toEqual(["2026-03-20", "2026-03-27", "2026-04-03", "2026-04-10"]);
    expect(occ.every((o) => minutesOfDay(o.start, PARIS) === 9 * 60)).toBe(true);
    // Before the change 09:00 is 08:00 UTC, after it 07:00 UTC.
    expect(occ[0].start.toISOString()).toBe("2026-03-20T08:00:00.000Z");
    expect(occ[2].start.toISOString()).toBe("2026-04-03T07:00:00.000Z");
    expect(occ.every((o) => o.end.getTime() - o.start.getTime() === 15 * 60_000)).toBe(true);
  });

  it("places events on a DST day by the wall clock", () => {
    const day = at("2026-03-29T12:00:00Z");
    const [box] = layoutDay([ev("a", "2026-03-29T08:00:00Z", "2026-03-29T09:00:00Z")], day, PARIS);
    // 08:00 UTC is 10:00 in Paris after the change.
    expect(box.top).toBe(10 * 60);
    expect(box.height).toBe(60);
  });
});

describe("overlap layout", () => {
  const day = at("2026-12-08T12:00:00Z");
  const Z = "UTC";

  it("gives a lone event the full width", () => {
    const [box] = layoutDay([ev("a", "2026-12-08T09:00:00Z", "2026-12-08T10:00:00Z")], day, Z);
    expect(box).toMatchObject({ top: 540, height: 60, column: 0, columns: 1, span: 1 });
  });

  it("splits overlapping events into columns", () => {
    const boxes = layoutDay(
      [
        ev("a", "2026-12-08T09:00:00Z", "2026-12-08T11:00:00Z"),
        ev("b", "2026-12-08T09:30:00Z", "2026-12-08T10:30:00Z"),
        ev("c", "2026-12-08T10:00:00Z", "2026-12-08T10:45:00Z"),
      ],
      day,
      Z,
    );
    const by = Object.fromEntries(boxes.map((b) => [b.event.id, b]));
    expect(by.a).toMatchObject({ column: 0, columns: 3 });
    expect(by.b).toMatchObject({ column: 1, columns: 3 });
    expect(by.c).toMatchObject({ column: 2, columns: 3 });
  });

  it("reuses a freed column and stretches into free columns", () => {
    const boxes = layoutDay(
      [
        ev("long", "2026-12-08T09:00:00Z", "2026-12-08T12:00:00Z"),
        ev("x", "2026-12-08T09:00:00Z", "2026-12-08T10:00:00Z"),
        ev("y", "2026-12-08T09:30:00Z", "2026-12-08T10:00:00Z"),
        ev("later", "2026-12-08T10:30:00Z", "2026-12-08T11:00:00Z"),
      ],
      day,
      Z,
    );
    const by = Object.fromEntries(boxes.map((b) => [b.event.id, b]));
    expect(by.long.column).toBe(0);
    expect(by.later.column).toBe(1);
    // Nothing else runs at 10:30 in column 2: "later" stretches over it.
    expect(by.later.span).toBe(2);
    expect(by.x.span).toBe(1);
  });

  it("keeps separate groups independent", () => {
    const boxes = layoutDay(
      [
        ev("a", "2026-12-08T09:00:00Z", "2026-12-08T10:00:00Z"),
        ev("b", "2026-12-08T09:00:00Z", "2026-12-08T10:00:00Z"),
        ev("c", "2026-12-08T14:00:00Z", "2026-12-08T15:00:00Z"),
      ],
      day,
      Z,
    );
    expect(boxes.find((b) => b.event.id === "c")).toMatchObject({ column: 0, columns: 1 });
  });

  it("touching events do not overlap", () => {
    const boxes = layoutDay(
      [ev("a", "2026-12-08T09:00:00Z", "2026-12-08T10:00:00Z"), ev("b", "2026-12-08T10:00:00Z", "2026-12-08T11:00:00Z")],
      day,
      Z,
    );
    expect(boxes.every((b) => b.columns === 1)).toBe(true);
  });

  it("cuts an overnight event at midnight on both days", () => {
    const night = ev("night", "2026-12-08T22:00:00Z", "2026-12-09T02:00:00Z");
    const [first] = layoutDay([night], day, Z);
    expect(first).toMatchObject({ top: 22 * 60, height: 120, endsAfter: true, startsBefore: false });
    const [second] = layoutDay([night], at("2026-12-09T12:00:00Z"), Z);
    expect(second).toMatchObject({ top: 0, height: 120, startsBefore: true });
  });

  it("gives tiny events a minimum height and leaves all-day events out", () => {
    const boxes = layoutDay(
      [ev("tiny", "2026-12-08T09:00:00Z", "2026-12-08T09:05:00Z"), ev("all", "2026-12-08T00:00:00Z", "2026-12-09T00:00:00Z", { allDay: true })],
      day,
      Z,
    );
    expect(boxes).toHaveLength(1);
    expect(boxes[0].height).toBe(15);
  });

  it("stacks multi-day bars in lanes", () => {
    const days = weekDays(day, 1, Z);
    const { segments, lanes } = layoutSpans(
      [
        ev("trip", "2026-12-07T00:00:00Z", "2026-12-10T00:00:00Z", { allDay: true }),
        ev("conf", "2026-12-09T00:00:00Z", "2026-12-12T00:00:00Z", { allDay: true }),
        ev("off", "2026-12-11T00:00:00Z", "2026-12-15T00:00:00Z", { allDay: true }),
      ],
      days,
      Z,
    );
    const by = Object.fromEntries(segments.map((s) => [s.event.id, s]));
    expect(by.trip).toMatchObject({ startIndex: 0, length: 3, lane: 0 });
    expect(by.conf).toMatchObject({ startIndex: 2, length: 3, lane: 1 });
    expect(by.off).toMatchObject({ startIndex: 4, length: 3, lane: 0, endsAfter: true });
    expect(lanes).toBe(2);
  });
});

describe("recurrence expansion", () => {
  const Z = "UTC";
  const range = (a: string, b: string) => [at(a), at(b)] as const;

  it("returns a plain event once, when in range", () => {
    const e = ev("a", "2026-12-08T09:00:00Z", "2026-12-08T10:00:00Z");
    expect(expandEvent(e, ...range("2026-12-01T00:00:00Z", "2026-12-31T00:00:00Z"), Z)).toHaveLength(1);
    expect(expandEvent(e, ...range("2027-01-01T00:00:00Z", "2027-01-31T00:00:00Z"), Z)).toHaveLength(0);
  });

  it("repeats daily with an interval and a count", () => {
    const e = ev("d", "2026-12-01T09:00:00Z", "2026-12-01T09:30:00Z", { recurrence: { freq: "daily", interval: 2, count: 4 } });
    const occ = expandEvent(e, ...range("2026-11-01T00:00:00Z", "2027-01-31T00:00:00Z"), Z);
    expect(occ.map((o) => dayKey(o.start, Z))).toEqual(["2026-12-01", "2026-12-03", "2026-12-05", "2026-12-07"]);
    expect(occ[0].key).toBe("d");
    expect(occ[1].key).toBe("d@2026-12-03");
  });

  it("repeats weekly on several days until a date", () => {
    const e = ev("w", "2026-12-01T09:00:00Z", "2026-12-01T10:00:00Z", {
      recurrence: { freq: "weekly", byWeekday: [2, 4], until: at("2026-12-15T00:00:00Z") },
    });
    const occ = expandEvent(e, ...range("2026-11-01T00:00:00Z", "2027-01-31T00:00:00Z"), Z);
    expect(occ.map((o) => dayKey(o.start, Z))).toEqual(["2026-12-01", "2026-12-03", "2026-12-08", "2026-12-10", "2026-12-15"]);
  });

  it("repeats every two weeks", () => {
    const e = ev("b", "2026-12-07T09:00:00Z", "2026-12-07T10:00:00Z", { recurrence: { freq: "weekly", interval: 2 } });
    const occ = expandEvent(e, ...range("2026-12-01T00:00:00Z", "2027-01-15T00:00:00Z"), Z);
    expect(occ.map((o) => dayKey(o.start, Z))).toEqual(["2026-12-07", "2026-12-21", "2027-01-04"]);
  });

  it("skips months without the day, like RFC 5545", () => {
    const e = ev("m", "2027-01-31T09:00:00Z", "2027-01-31T10:00:00Z", { recurrence: { freq: "monthly" } });
    const occ = expandEvent(e, ...range("2027-01-01T00:00:00Z", "2027-06-01T00:00:00Z"), Z);
    expect(occ.map((o) => dayKey(o.start, Z))).toEqual(["2027-01-31", "2027-03-31", "2027-05-31"]);
  });

  it("repeats yearly, and a 29 February only in leap years", () => {
    const e = ev("y", "2028-02-29T00:00:00Z", "2028-03-01T00:00:00Z", { allDay: true, recurrence: { freq: "yearly" } });
    const occ = expandEvent(e, ...range("2028-01-01T00:00:00Z", "2037-01-01T00:00:00Z"), Z);
    expect(occ.map((o) => dayKey(o.start, Z))).toEqual(["2028-02-29", "2032-02-29", "2036-02-29"]);
  });

  it("leaves out skipped dates, and skipOccurrence adds one", () => {
    const e = ev("x", "2026-12-01T09:00:00Z", "2026-12-01T10:00:00Z", { recurrence: { freq: "daily", count: 3 } });
    const all = expandEvent(e, ...range("2026-12-01T00:00:00Z", "2026-12-10T00:00:00Z"), Z);
    const skipped = skipOccurrence(e, all[1], Z);
    expect(skipped.recurrence?.exdates).toEqual(["2026-12-02"]);
    expect(expandEvent(skipped, ...range("2026-12-01T00:00:00Z", "2026-12-10T00:00:00Z"), Z).map((o) => dayKey(o.start, Z))).toEqual([
      "2026-12-01",
      "2026-12-03",
    ]);
  });

  it("only returns occurrences in the window, fast, for an old open-ended series", () => {
    const e = ev("old", "2016-01-04T09:00:00Z", "2016-01-04T10:00:00Z", { recurrence: { freq: "daily" } });
    const t0 = performance.now();
    const occ = expandEvent(e, ...range("2026-12-07T00:00:00Z", "2026-12-14T00:00:00Z"), Z);
    expect(performance.now() - t0).toBeLessThan(50);
    expect(occ.map((o) => dayKey(o.start, Z))).toEqual([
      "2026-12-07",
      "2026-12-08",
      "2026-12-09",
      "2026-12-10",
      "2026-12-11",
      "2026-12-12",
      "2026-12-13",
    ]);
  });

  it("merges and sorts several series", () => {
    const occ = expandEvents(
      [
        ev("b", "2026-12-01T11:00:00Z", "2026-12-01T12:00:00Z", { recurrence: { freq: "daily" } }),
        ev("a", "2026-12-01T09:00:00Z", "2026-12-01T10:00:00Z", { recurrence: { freq: "daily" } }),
      ],
      ...range("2026-12-02T00:00:00Z", "2026-12-03T00:00:00Z"),
      Z,
    );
    expect(occ.map((o) => o.source.id)).toEqual(["a", "b"]);
  });

  it("describes a rule in words", () => {
    const tue = at("2026-12-08T09:00:00Z");
    expect(describeRecurrence({ freq: "weekly" }, tue, "fr", Z)).toBe("Toutes les semaines le mardi");
    expect(describeRecurrence({ freq: "weekly", byWeekday: [1, 2, 3, 4, 5] }, tue, "fr", Z)).toBe("Tous les jours ouvrés (lun. – ven.)");
    expect(describeRecurrence({ freq: "monthly", count: 6 }, tue, "en", Z)).toBe("Monthly on day 8, 6 times");
    expect(describeRecurrence(undefined, tue, "fr", Z)).toBe("Ne se répète pas");
  });
});

describe("moving and formatting", () => {
  it("moves a timed event and keeps its length; an all-day event moves by days", () => {
    const e = ev("a", "2026-12-08T09:00:00Z", "2026-12-08T10:30:00Z");
    const moved = moveEvent(e, at("2026-12-10T14:00:00Z"), "UTC");
    expect(moved.end.toISOString()).toBe("2026-12-10T15:30:00.000Z");
    const all = ev("b", "2026-03-28T00:00:00+01:00", "2026-03-30T00:00:00+02:00", { allDay: true });
    const shifted = moveEvent(all, at("2026-03-27T00:00:00+01:00"), PARIS);
    expect(dayKey(shifted.start, PARIS)).toBe("2026-03-27");
    expect(dayKey(shifted.end, PARIS)).toBe("2026-03-29");
  });

  it("formats times in each locale and zone", () => {
    const t = at("2026-12-08T08:00:00Z");
    expect(formatTime(t, "fr", PARIS)).toBe("09:00");
    expect(formatTime(t, "en", NY)).toBe("3 AM");
    expect(formatWeekRange(wallTime(2026, 10, 30, 0, PARIS), wallTime(2026, 11, 6, 0, PARIS), "fr", PARIS)).toBe("30 nov. – 6 déc. 2026");
    expect(formatEventWhen({ start: t, end: at("2026-12-08T09:30:00Z") }, "fr", PARIS)).toBe("mar. 8 déc., 09:00 – 10:30");
  });

  it("offers range presets ending today", () => {
    const today = wallTime(2026, 11, 3, 600, PARIS);
    const presets = Object.fromEntries(rangePresets(today, "fr", PARIS).map((p) => [p.id, p.range]));
    expect(dayKey(presets["last-7"].from, PARIS)).toBe("2026-11-27");
    expect(dayKey(presets["last-month"].from, PARIS)).toBe("2026-11-01");
    expect(dayKey(presets["last-month"].to, PARIS)).toBe("2026-11-30");
    expect(dayKey(presets["this-week"].from, PARIS)).toBe("2026-11-30");
  });
});

describe("booking slots", () => {
  const hours = { 1: [[9 * 60, 12 * 60], [14 * 60, 17 * 60]], 2: [[9 * 60, 17 * 60]] } as const;
  const monday = wallTime(2026, 11, 7, 12 * 60, COTONOU);

  it("lists the host's open slots, minus busy times", () => {
    const slots = availableSlots({
      day: monday,
      hours: hours as never,
      duration: 60,
      hostZone: COTONOU,
      viewerZone: COTONOU,
      busy: [{ start: wallTime(2026, 11, 7, 10 * 60, COTONOU), end: wallTime(2026, 11, 7, 11 * 60, COTONOU) }],
    });
    expect(slots.map((s) => formatTime(s, "fr", COTONOU))).toEqual(["09:00", "11:00", "14:00", "15:00", "16:00"]);
  });

  it("shows the host's hours in the viewer's zone, and can cross the viewer's midnight", () => {
    const slots = availableSlots({ day: wallTime(2026, 11, 7, 12 * 60, NY), hours: hours as never, duration: 60, hostZone: COTONOU, viewerZone: NY });
    // 09:00 in Cotonou (GMT+1) is 03:00 in New York (GMT-5).
    expect(formatTime(slots[0], "fr", NY)).toBe("03:00");
    expect(slots.every((s) => dayKey(s, NY) === "2026-12-07")).toBe(true);
  });

  it("respects the notice period and closed days", () => {
    const now = wallTime(2026, 11, 7, 13 * 60, COTONOU);
    const slots = availableSlots({ day: monday, hours: hours as never, duration: 30, step: 30, hostZone: COTONOU, viewerZone: COTONOU, now, minNoticeMinutes: 120 });
    expect(formatTime(slots[0], "fr", COTONOU)).toBe("15:00");
    expect(availableSlots({ day: monday, hours: hours as never, duration: 30, hostZone: COTONOU, viewerZone: COTONOU, closedDays: ["2026-12-07"] })).toEqual([]);
  });
});
