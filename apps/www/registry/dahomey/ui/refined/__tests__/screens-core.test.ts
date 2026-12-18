import { describe, expect, it } from "vitest";
import {
  addDays,
  assignGuest,
  clock,
  daysUntil,
  fillTemplate,
  fold,
  formatBytes,
  formatMs,
  formatWait,
  groupShuttles,
  growth,
  insertAt,
  isStillNew,
  moveItem,
  mrrSeries,
  rankEntries,
  renderTemplate,
  spanState,
  splitMatch,
  templateVariables,
  termProgress,
  traceLength,
  transferLeft,
  unassigned,
} from "../screens-core";
import { buildAt } from "../ai-document-builder";
import { turnAt } from "../call-log";
import { chipLayout } from "../chip-diagram";
import { contractStatus } from "../contract-detail";
import { parseAddresses } from "../email-composer";
import { smsSegments } from "../message-templates";
import { overallAverage } from "../progress-report";
import { missingFields } from "../workflow-builder";

const nb = (s: string) => s.replace(/[\u202f\u00a0]/g, " ");

describe("bytes and waits", () => {
  it("formats sizes in French and English units", () => {
    expect(formatBytes(0)).toBe("0 o");
    expect(nb(formatBytes(12_400_000))).toBe("12,4 Mo");
    expect(formatBytes(12_400_000, "en")).toBe("12.4 MB");
    expect(nb(formatBytes(312_000_000))).toBe("312 Mo");
  });
  it("says waits short", () => {
    expect(formatWait(7.2)).toBe("8 s");
    expect(formatWait(125)).toBe("2 min 05");
    expect(formatWait(4320)).toBe("1 h 12");
  });
  it("knows what a transfer has left, and nothing when stalled", () => {
    expect(transferLeft(25, 100, 5)).toEqual({ ratio: 0.25, seconds: 15 });
    expect(transferLeft(25, 100, 0).seconds).toBeNull();
    expect(transferLeft(150, 100, 1).ratio).toBe(1);
  });
});

describe("search", () => {
  const words = [{ t: "Crénage" }, { t: "Approche" }, { t: "Chasse" }, { t: "Interlignage", d: "distance entre les lignes" }];
  it("folds accents and case", () => expect(fold("Élève Crénage")).toBe("eleve crenage"));
  it("ranks prefixes first, then inner matches, then other fields", () => {
    const r = rankEntries(words, "ch", (w) => w.t, (w) => w.d ?? "");
    expect(r.map((w) => w.t)).toEqual(["Chasse", "Approche"]);
    expect(rankEntries(words, "crena", (w) => w.t, () => "")[0].t).toBe("Crénage");
    expect(rankEntries(words, "lignes", (w) => w.t, (w) => w.d ?? "").map((w) => w.t)).toEqual(["Interlignage"]);
    expect(rankEntries(words, "  ", (w) => w.t, () => "")).toEqual([]);
  });
  it("splits a text around its matches, accent-blind", () => {
    expect(splitMatch("Crénage", "cre")).toEqual([
      { text: "Cré", match: true },
      { text: "nage", match: false },
    ]);
    expect(splitMatch("abc", "")).toEqual([{ text: "abc", match: false }]);
  });
});

describe("rooming and transfers", () => {
  const rooms = [
    { id: "a", name: "A", beds: 1 },
    { id: "b", name: "B", beds: 2 },
  ];
  it("moves a guest, refuses a full room, takes a guest out", () => {
    let r = assignGuest({}, rooms, "x", "a");
    expect(r).toEqual({ a: ["x"], b: [] });
    expect(assignGuest(r, rooms, "y", "a")).toBe(r);
    r = assignGuest(r, rooms, "x", "b");
    expect(r).toEqual({ a: [], b: ["x"] });
    expect(assignGuest(r, rooms, "x", null)).toEqual({ a: [], b: [] });
    expect(unassigned({ b: ["x"] }, ["x", "y", "z"])).toEqual(["y", "z"]);
  });
  it("groups arrivals into shuttles by wait and seats", () => {
    const a = (id: string, at: number) => ({ id, name: id, at });
    const s = groupShuttles([a("3", 500), a("1", 420), a("2", 440), a("4", 900)], 40, 8);
    expect(s.map((x) => x.riders.map((r) => r.id))).toEqual([["1", "2"], ["3"], ["4"]]);
    expect(s[0].leaves).toBe(440);
    expect(groupShuttles([a("1", 0), a("2", 1), a("3", 2)], 60, 2).map((x) => x.riders.length)).toEqual([2, 1]);
    expect(clock(7 * 60 + 5)).toBe("07:05");
    expect(clock(1445)).toBe("00:05");
  });
});

describe("money, dates and growth", () => {
  it("runs MRR forward month by month", () => {
    const s = mrrSeries(1000, [
      { month: "J", added: 300, expansion: 50, contraction: 20, churned: 30 },
      { month: "F", added: 0, expansion: 0, contraction: 0, churned: 100 },
    ]);
    expect(s.map((m) => [m.mrr, m.net])).toEqual([
      [1300, 300],
      [1200, -100],
    ]);
    expect(growth(1000, 1100)).toBeCloseTo(0.1);
    expect(growth(0, 5)).toBe(0);
  });
  it("counts days, terms and expiry", () => {
    expect(daysUntil("2026-12-21T18:00:00Z", "2026-12-18T10:00:00Z")).toBe(4);
    expect(daysUntil("2026-01-01", "2026-02-01")).toBe(0);
    expect(addDays("2026-12-25T00:00:00Z", 7).toISOString().slice(0, 10)).toBe("2027-01-01");
    expect(termProgress("2026-01-01", "2026-01-11", "2026-01-06")).toBeCloseTo(0.5);
    expect(isStillNew("2027-01-01", "2026-12-31")).toBe(true);
    expect(isStillNew("2027-01-01", "2027-01-01")).toBe(false);
    expect(isStillNew("pas une date", 0)).toBe(false);
  });
  it("tells a contract's status from its end and notice", () => {
    expect(contractStatus({ end: "2027-06-30", noticeDays: 30 }, "2026-12-18")).toBe("active");
    expect(contractStatus({ end: "2027-01-31", noticeDays: 30 }, "2026-12-18")).toBe("renew");
    expect(contractStatus({ end: "2026-01-31" }, "2026-12-18")).toBe("ended");
    expect(contractStatus({ end: "2027-06-30", terminated: true }, "2026-12-18")).toBe("terminated");
  });
});

describe("templates and messages", () => {
  it("lists and fills variables, keeping unknown ones", () => {
    const tpl = "Bonjour {{prenom}}, {{ formation }} le {{date}}. {{prenom}}";
    expect(templateVariables(tpl)).toEqual(["prenom", "formation", "date"]);
    expect(renderTemplate(tpl, { prenom: "Awa", formation: "Gestion" })).toBe("Bonjour Awa, Gestion le {{date}}. Awa");
    expect(fillTemplate("a {{x}}", {}).at(-1)).toEqual({ text: "x", variable: "x", missing: true });
  });
  it("counts SMS parts", () => {
    expect(smsSegments(160)).toBe(1);
    expect(smsSegments(161)).toBe(2);
    expect(smsSegments(307)).toBe(3);
  });
  it("splits typed addresses into valid and invalid", () => {
    expect(parseAddresses("awa@exemple.bj, koffi@x , nope; marc@exemple.com")).toEqual({ valid: ["awa@exemple.bj", "marc@exemple.com"], invalid: ["koffi@x", "nope"] });
  });
});

describe("traces, calls and builders", () => {
  const spans = [
    { id: "a", start: 0, duration: 100 },
    { id: "b", start: 100, duration: 300 },
  ];
  it("plays spans on a clock", () => {
    expect(traceLength(spans)).toBe(400);
    expect(spanState(spans[1], 50)).toEqual({ state: "waiting", ratio: 0 });
    expect(spanState(spans[1], 250)).toEqual({ state: "running", ratio: 0.5 });
    expect(spanState(spans[0], 100).state).toBe("done");
    expect(formatMs(420)).toBe("420 ms");
    expect(formatMs(1800)).toBe("1,8 s");
  });
  it("finds the turn being said", () => {
    const turns = [
      { at: 0, speaker: "agent" as const, text: "a" },
      { at: 5, speaker: "caller" as const, text: "b" },
    ];
    expect(turnAt(turns, 4.9)).toBe(0);
    expect(turnAt(turns, 5)).toBe(1);
    expect(turnAt([{ at: 2, speaker: "agent", text: "x" }], 1)).toBe(-1);
  });
  it("builds a document: steps, then lines during the second step, then done", () => {
    expect(buildAt(0, 4, 3)).toMatchObject({ stepDone: 0, shownLines: 0, done: false });
    expect(buildAt(1, 4, 3)).toMatchObject({ stepDone: 1, shownLines: 1 });
    expect(buildAt(3, 4, 3)).toMatchObject({ stepDone: 1, shownLines: 3 });
    expect(buildAt(5, 4, 3)).toMatchObject({ stepDone: 3, shownLines: 3, done: false });
    expect(buildAt(6, 4, 3)).toMatchObject({ stepDone: 4, done: true, total: 6 });
  });
  it("moves and inserts steps, and knows what a step misses", () => {
    expect(moveItem([1, 2, 3], 0, 2)).toEqual([2, 3, 1]);
    expect(moveItem([1, 2, 3], 1, 9)).toEqual([1, 3, 2]);
    expect(insertAt([1, 3], 1, 2)).toEqual([1, 2, 3]);
    const modules = [{ id: "m", category: "c", title: "t", fields: [{ key: "a", label: "A", type: "text" as const }, { key: "b", label: "B", type: "text" as const }] }];
    expect(missingFields({ id: "n", module: "m", config: { a: "x", b: " " } }, modules)).toEqual(["b"]);
  });
  it("lays a chip diagram across or down, one trace per module", () => {
    const across = chipLayout(["a", "b", "c"], ["x", "y"], "across");
    const down = chipLayout(["a", "b", "c"], ["x", "y"], "down");
    expect(across.traces).toHaveLength(5);
    expect(down.traces).toHaveLength(5);
    expect(across.W).toBeGreaterThan(down.W);
    for (const t of across.traces) expect(t.length).toBeGreaterThan(0);
  });
  it("averages the last scores", () => {
    expect(overallAverage([{ name: "a", scores: [10, 12] }, { name: "b", scores: [14] }, { name: "c", scores: [] }])).toBe(13);
  });
});
