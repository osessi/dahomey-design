import { describe, expect, it } from "vitest";
import {
  addChild,
  attendance,
  fanPose,
  flattenOrg,
  folderSize,
  formatBytes,
  gridMove,
  groupByDay,
  openingState,
  packSaving,
  parentOf,
  pathTo,
  planTotal,
  ratingStats,
  readingMinutes,
  removeNode,
  seatTone,
  segmentShares,
  sessionsInMonth,
  tierProgress,
  updateNode,
  zonedClock,
  type FileNode,
  type OrgNode,
} from "../kit-core";

describe("contact hours", () => {
  const hours = { days: [1, 2, 3, 4, 5], from: "08:30", to: "18:00" };
  it("is open inside the hours on a working day", () => {
    expect(openingState(hours, new Date(2026, 11, 16, 10, 0)).open).toBe(true); // a Wednesday
  });
  it("names the next opening after hours and over the weekend", () => {
    expect(openingState(hours, new Date(2026, 11, 16, 19, 0))).toEqual({ open: false, next: { day: 4, at: "08:30" } });
    expect(openingState(hours, new Date(2026, 11, 16, 7, 0))).toEqual({ open: false, next: { day: 3, at: "08:30" } });
    expect(openingState(hours, new Date(2026, 11, 19, 12, 0))).toEqual({ open: false, next: { day: 1, at: "08:30" } }); // Saturday
  });
  it("reads the clock in the team's time zone", () => {
    // 07:30 UTC is 08:30 in Porto-Novo (UTC+1).
    expect(zonedClock(new Date(Date.UTC(2026, 11, 16, 7, 30)), "Africa/Porto-Novo")).toEqual({ day: 3, minute: 8 * 60 + 30 });
    expect(openingState({ ...hours, timeZone: "Africa/Porto-Novo" }, new Date(Date.UTC(2026, 11, 16, 7, 30))).open).toBe(true);
  });
});

describe("reading and fan", () => {
  it("counts at least a minute of reading", () => {
    expect(readingMinutes("un deux trois")).toBe(1);
    expect(readingMinutes(Array(660).fill("mot").join(" "))).toBe(3);
  });
  it("turns, lowers and hides cards away from the front", () => {
    expect(fanPose(0)).toMatchObject({ rotate: 0, x: 0, y: 0, scale: 1, hidden: false });
    const left = fanPose(-1);
    const right = fanPose(1);
    expect(left.rotate).toBe(-right.rotate);
    expect(right.y).toBeGreaterThan(0);
    expect(right.z).toBeLessThan(fanPose(0).z);
    expect(fanPose(4).hidden).toBe(true);
  });
});

describe("plans and credits", () => {
  it("prices seats per month, per billing and the yearly saving", () => {
    const price = { monthly: 2400, yearly: 2000 };
    expect(planTotal(price, 3, "month")).toEqual({ perMonth: 7200, perBilling: 7200, yearlySaving: 14400 });
    expect(planTotal(price, 3, "year")).toEqual({ perMonth: 6000, perBilling: 72000, yearlySaving: 14400 });
    expect(planTotal(price, 0, "month").perMonth).toBe(2400);
  });
  it("computes a pack's saving against the dearest per credit", () => {
    const packs = [
      { credits: 500, price: 900 },
      { credits: 2000, price: 3000 },
      { credits: 10000, price: 12000 },
    ];
    expect(packs.map((p) => packSaving(p, packs))).toEqual([0, 17, 33]);
  });
});

describe("loyalty", () => {
  const tiers = [
    { name: "B", from: 500 },
    { name: "A", from: 0 },
    { name: "C", from: 2000 },
  ];
  it("finds the tier, the next one and the way there", () => {
    expect(tierProgress(1340, tiers)).toMatchObject({ index: 1, current: { name: "B" }, next: { name: "C" }, missing: 660 });
    expect(tierProgress(1340, tiers).share).toBeCloseTo(0.56, 2);
    expect(tierProgress(5000, tiers)).toMatchObject({ index: 2, next: undefined, share: 1, missing: 0 });
  });
});

describe("files", () => {
  const tree: FileNode = {
    id: "r",
    name: "Root",
    kind: "folder",
    children: [
      { id: "a", name: "A", kind: "folder", children: [{ id: "f", name: "f.pdf", kind: "file", size: 1500 }] },
      { id: "g", name: "g.png", kind: "file", size: 500 },
    ],
  };
  it("formats sizes in each language", () => {
    expect(formatBytes(840)).toBe("840 o");
    expect(formatBytes(1_240_000)).toBe("1,2 Mo");
    expect(formatBytes(1_240_000, "en")).toBe("1.2 MB");
    expect(formatBytes(48_000, "en")).toBe("48 KB");
  });
  it("walks to a node and sums a folder", () => {
    expect(pathTo(tree, "f").map((n) => n.id)).toEqual(["r", "a", "f"]);
    expect(pathTo(tree, "nope")).toEqual([]);
    expect(folderSize(tree)).toBe(2000);
  });
  it("moves in a grid with arrows, Home and End", () => {
    expect(gridMove(0, "ArrowRight", 4, 10)).toBe(1);
    expect(gridMove(1, "ArrowDown", 4, 10)).toBe(5);
    expect(gridMove(8, "ArrowDown", 4, 10)).toBe(8);
    expect(gridMove(5, "ArrowUp", 4, 10)).toBe(1);
    expect(gridMove(0, "ArrowLeft", 4, 10)).toBe(0);
    expect(gridMove(3, "End", 4, 10)).toBe(9);
    expect(gridMove(3, "Home", 4, 10)).toBe(0);
  });
});

describe("activity", () => {
  it("groups by day, newest first, with today and yesterday named", () => {
    const now = new Date(2026, 11, 16, 17, 0);
    const groups = groupByDay(
      [
        { at: new Date(2026, 11, 14, 9).toISOString() },
        { at: new Date(2026, 11, 16, 9).toISOString() },
        { at: new Date(2026, 11, 15, 9).toISOString() },
        { at: new Date(2026, 11, 16, 12).toISOString() },
      ],
      now,
    );
    expect(groups.map((g) => g.label)).toEqual(["Aujourd'hui", "Hier", "lundi 14 décembre"]);
    expect(groups[0].items).toHaveLength(2);
    expect(groupByDay([{ at: now }], now, "en")[0].label).toBe("Today");
  });
});

describe("pipeline", () => {
  it("keeps small stages visible and sums to 100", () => {
    const shares = segmentShares([1, 50, 49]);
    expect(shares[0]).toBe(6);
    expect(shares.reduce((a, b) => a + b, 0)).toBeCloseTo(100, 6);
    expect(segmentShares([0, 0])).toEqual([50, 50]);
    expect(segmentShares([0, 10])).toEqual([0, 100]);
  });
});

describe("org chart", () => {
  const tree: OrgNode = {
    id: "d",
    name: "D",
    role: "r",
    children: [
      { id: "a", name: "A", role: "r", children: [{ id: "a1", name: "A1", role: "r" }] },
      { id: "b", name: "B", role: "r" },
    ],
  };
  it("adds, renames and finds parents without touching the original", () => {
    const added = addChild(tree, "b", { id: "b1", name: "B1", role: "r" });
    expect(parentOf(added, "b1")?.id).toBe("b");
    expect(tree.children?.[1].children).toBeUndefined();
    expect(flattenOrg(updateNode(tree, "a1", (n) => ({ ...n, name: "Z" }))).find((n) => n.id === "a1")?.name).toBe("Z");
    expect(parentOf(tree, "d")).toBeUndefined();
  });
  it("moves a removed person's reports up to their manager", () => {
    const next = removeNode(tree, "a");
    expect(next.children?.map((c) => c.id)).toEqual(["a1", "b"]);
    expect(removeNode(tree, "d")).toEqual(tree);
  });
});

describe("ratings, seats and attendance", () => {
  it("averages ratings and counts each star", () => {
    expect(ratingStats([5, 4, 5, 3, 5])).toEqual({ average: 4.4, count: 5, distribution: [3, 1, 1, 0, 0] });
    expect(ratingStats([])).toEqual({ average: 0, count: 0, distribution: [0, 0, 0, 0, 0] });
  });
  it("reads seats as open, few or full", () => {
    expect(seatTone(5, 12)).toBe("open");
    expect(seatTone(2, 20)).toBe("few");
    expect(seatTone(4, 20)).toBe("few");
    expect(seatTone(0, 10)).toBe("full");
  });
  it("keeps a month's sessions in date order", () => {
    const list = [{ start: "2027-01-20T09:00" }, { start: "2027-02-01T09:00" }, { start: "2027-01-06T09:00" }];
    expect(sessionsInMonth(list, 2027, 0).map((s) => s.start)).toEqual(["2027-01-06T09:00", "2027-01-20T09:00"]);
  });
  it("counts overlapping connections once and clips them to the session", () => {
    const session = { start: 0, end: 100 };
    expect(
      attendance(
        [
          { join: -10, leave: 40 },
          { join: 30, leave: 60 },
          { join: 80, leave: 200 },
        ],
        session,
      ),
    ).toEqual({ ms: 80, share: 0.8, joins: 3 });
  });
});
