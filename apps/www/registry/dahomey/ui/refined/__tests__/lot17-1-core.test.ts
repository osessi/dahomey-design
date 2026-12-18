import { describe, expect, it } from "vitest";
import { balance, csvText, periodKey, periodsOf, toCsv, toFec, type LedgerEntry } from "../accounting-export";
import { filterCards } from "../card-grid";
import { nextChoice } from "../choice-cards";
import { eligibilityVerdict } from "../eligibility-check";
import { searchEmoji, toggleReaction } from "../emoji-reactions";
import { layoutGraph, nearestInDirection } from "../entity-graph";
import { fromDay, ganttRange, moveTask, resizeTask, toDay } from "../gantt";
import { readingMinutes } from "../legal-page";
import { swipeDirection } from "../photo-gallery";
import { radialPositions } from "../radial-menu";
import { tiltProgress } from "../scroll-tilt-screen";
import { parseInline, parseMarkdown, prefixLines, wordCount, wrapSelection } from "../split-editor";
import { burndownPace, idealLine, sprintDays } from "../sprint-panel";
import { flipState } from "../text-flip";
import { funnelGeometry, funnelSchedule, interleave } from "../tool-funnel";
import { capStatus, projectSpend } from "../usage-caps";
import { ringOffset } from "../voice-picker";

describe("sections", () => {
  it("reading time rounds to whole minutes, at least one", () => {
    expect(readingMinutes(0)).toBe(1);
    expect(readingMinutes(660)).toBe(3);
  });

  it("funnel geometry: one path per lane, all ending at the neck, inside the stage", () => {
    for (const across of [true, false]) {
      const g = funnelGeometry(3, across);
      expect(g.paths).toHaveLength(3);
      expect(g.starts.every((s) => s.x >= 0 && s.x <= g.w && s.y >= 0 && s.y <= g.h)).toBe(true);
      expect(g.target.x + g.target.w).toBeLessThanOrEqual(g.w);
      expect(g.target.y + g.target.h).toBeLessThanOrEqual(g.h);
    }
    expect(funnelGeometry(3, true).across).toBe(true);
  });

  it("funnel schedule spaces the marks and leaves room for a full trip", () => {
    const s = funnelSchedule(9, 600, 3000);
    expect(s.delays).toEqual([0, 600, 1200, 1800, 2400, 3000, 3600, 4200, 4800]);
    expect(s.cycle).toBe(5400);
    expect(funnelSchedule(2, 600, 3000).cycle).toBe(3600);
    expect(interleave([["a1", "a2"], ["b1"], ["c1", "c2", "c3"]])).toEqual(["a1", "b1", "c1", "a2", "c2", "c3"]);
  });

  it("eligibility: blocking answers are listed, unanswered ones are not", () => {
    const qs = [
      { id: "a", text: "A ?", expect: true, reason: "ra" },
      { id: "b", text: "B ?", expect: false, reason: "rb" },
    ];
    expect(eligibilityVerdict(qs, {})).toMatchObject({ done: false, eligible: true });
    expect(eligibilityVerdict(qs, { a: true, b: false })).toMatchObject({ done: true, eligible: true });
    const v = eligibilityVerdict(qs, { a: false, b: true });
    expect(v.eligible).toBe(false);
    expect(v.blocking.map((q) => q.reason)).toEqual(["ra", "rb"]);
  });

  it("tilt progress goes 0 → 1 as the block climbs the viewport", () => {
    expect(tiltProgress(800, 800)).toBe(0);
    expect(tiltProgress(1200, 800)).toBe(0);
    expect(tiltProgress(800 - 280, 800)).toBeCloseTo(0.5);
    expect(tiltProgress(0, 800)).toBe(1);
    expect(tiltProgress(10, 0)).toBe(1);
  });
});

describe("navigation and display", () => {
  it("radial positions spread on the arc, and a spiral moves out", () => {
    const p = radialPositions(3, { radius: 100, start: -180, end: 0 });
    expect(p[0].x).toBe(-100);
    expect(p[0].y).toBeCloseTo(0);
    expect(p[1].x).toBeCloseTo(0);
    expect(p[1].y).toBeCloseTo(-100);
    expect(p[2].x).toBeCloseTo(100);
    const s = radialPositions(3, { radius: 50, spiral: 10, start: 0, end: 0 });
    expect(s.map((q) => q.x)).toEqual([50, 60, 70]);
    expect(radialPositions(4, { start: 0, end: 360 })).toHaveLength(4);
  });

  it("text flip turns a set number of rounds, then rests on the first word", () => {
    expect(flipState(0, 3, 2)).toEqual({ index: 0, done: false });
    expect(flipState(4, 3, 2)).toEqual({ index: 1, done: false });
    expect(flipState(6, 3, 2)).toEqual({ index: 0, done: true });
    expect(flipState(1000, 3, Infinity).done).toBe(false);
  });

  it("card filters keep a category, or everything", () => {
    const cards = [{ category: "a" }, { category: "b" }, { category: "a" }];
    expect(filterCards(cards, null)).toHaveLength(3);
    expect(filterCards(cards, "a")).toHaveLength(2);
  });

  it("choices: radio replaces, checkbox toggles", () => {
    expect(nextChoice(["a"], "b", false)).toEqual(["b"]);
    expect(nextChoice(["a"], "b", true)).toEqual(["a", "b"]);
    expect(nextChoice(["a", "b"], "a", true)).toEqual(["b"]);
  });

  it("swipes need distance and a mostly sideways move", () => {
    expect(swipeDirection(-80, 10)).toBe(1);
    expect(swipeDirection(80, 10)).toBe(-1);
    expect(swipeDirection(20, 0)).toBe(0);
    expect(swipeDirection(60, 90)).toBe(0);
  });
});

describe("tools", () => {
  const nodes = ["a", "b", "c", "d", "e"].map((id) => ({ id, label: id, type: "t" }));
  const links = [
    { source: "a", target: "b" },
    { source: "a", target: "c" },
    { source: "d", target: "e" },
  ];

  it("graph layout is the same every time, stays in the box and keeps nodes apart", () => {
    const one = layoutGraph(nodes, links, { width: 400, height: 300, pad: 20 });
    expect(layoutGraph(nodes, links, { width: 400, height: 300, pad: 20 })).toEqual(one);
    for (const p of Object.values(one)) {
      expect(p.x).toBeGreaterThanOrEqual(20);
      expect(p.x).toBeLessThanOrEqual(380);
      expect(p.y).toBeGreaterThanOrEqual(20);
      expect(p.y).toBeLessThanOrEqual(280);
    }
    const ids = Object.keys(one);
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) expect(Math.hypot(one[ids[i]].x - one[ids[j]].x, one[ids[i]].y - one[ids[j]].y)).toBeGreaterThan(20);
    expect(layoutGraph([], [])).toEqual({});
  });

  it("arrow keys find the nearest node that way", () => {
    const pos = { m: { x: 100, y: 100 }, r: { x: 200, y: 110 }, far: { x: 400, y: 100 }, u: { x: 100, y: 0 } };
    expect(nearestInDirection(pos, "m", "right")).toBe("r");
    expect(nearestInDirection(pos, "m", "up")).toBe("u");
    expect(nearestInDirection(pos, "m", "left")).toBe("m");
  });

  it("gantt days round-trip, move and resize", () => {
    expect(fromDay(toDay("2026-12-31"))).toBe("2026-12-31");
    expect(toDay("2027-01-01") - toDay("2026-12-31")).toBe(1);
    const t = { id: "a", name: "A", start: "2026-12-14", end: "2026-12-18" };
    expect(moveTask(t, 3)).toMatchObject({ start: "2026-12-17", end: "2026-12-21" });
    expect(resizeTask(t, "end", 2).end).toBe("2026-12-20");
    expect(resizeTask(t, "end", -10).end).toBe("2026-12-14");
    expect(resizeTask(t, "start", 10).start).toBe("2026-12-18");
    const r = ganttRange([t], "2026-12-20");
    expect((r.from + 3) % 7).toBe(0); // a Monday
    expect(r.from).toBeLessThan(toDay("2026-12-14"));
    expect(r.to).toBeGreaterThan(toDay("2026-12-20"));
  });

  const E: LedgerEntry[] = [
    { date: "2026-11-03", journal: "VT", number: "VT-1", account: "411000", label: "Facture; « A »", debit: 11800, credit: 0 },
    { date: "2026-11-03", journal: "VT", number: "VT-1", account: "706000", label: "Facture; « A »", debit: 0, credit: 11800 },
    { date: "2026-12-01", journal: "BQ", number: "BQ-1", account: "512000", label: "Règlement", debit: 500, credit: 0 },
  ];

  it("export: periods, balance, CSV and FEC", () => {
    expect(periodKey("2026-11-03", "month")).toBe("2026-11");
    expect(periodKey("2026-11-03", "quarter")).toBe("2026-T4");
    expect(periodKey("2026-02-03", "quarter")).toBe("2026-T1");
    expect(periodsOf(E, "month")).toEqual(["2026-12", "2026-11"]);
    expect(balance(E.slice(0, 2))).toMatchObject({ balanced: true, debit: 11800 });
    expect(balance(E)).toMatchObject({ balanced: false, gap: 500 });
    const csv = toCsv(E.slice(0, 1)).split("\r\n");
    expect(csv[0].split(";")).toHaveLength(9);
    expect(csv[1]).toContain('"Facture; « A »"');
    expect(csv[1]).toContain("118,00;0,00");
    const fec = toFec(E.slice(0, 1), { VT: "Ventes" }).split("\r\n");
    expect(fec[0].split("\t")).toHaveLength(18);
    expect(fec[1].split("\t")).toHaveLength(18);
    expect(fec[1]).toContain("VT\tVentes\tVT-1\t20261103");
  });

  it("export: formula-like text is neutralised, negative amounts stay numbers", () => {
    expect(csvText('=HYPERLINK("http://x","clic")')).toBe(`"'=HYPERLINK(""http://x"",""clic"")"`);
    expect(csvText("+33 1")).toBe("'+33 1");
    expect(csvText("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(csvText("a\rb")).toBe('"a\rb"');
    expect(csvText("Facture")).toBe("Facture");
    const line = toCsv([{ date: "2026-11-03", journal: "VT", number: "1", account: "411000", label: "=1+1", debit: 0, credit: -12345 }]).split("\r\n")[1];
    expect(line.endsWith(";0,00;-123,45")).toBe(true);
    expect(line).toContain(";'=1+1;");
  });

  it("caps: projection and statuses", () => {
    expect(projectSpend(1000, 10, 30)).toBe(3000);
    expect(projectSpend(500, 0, 30)).toBe(500);
    expect(capStatus(100, 0, 9999)).toBe("ok");
    expect(capStatus(100, 1000, 900)).toBe("ok");
    expect(capStatus(100, 1000, 1200)).toBe("watch");
    expect(capStatus(850, 1000, 1200)).toBe("near");
    expect(capStatus(1000, 1000, 1200)).toBe("over");
  });

  it("emoji search folds accents and reactions toggle", () => {
    expect(searchEmoji("fete").map((e) => e.emoji)).toContain("🥳");
    expect(searchEmoji("pouce levé").map((e) => e.emoji)).toEqual(["👍"]);
    expect(searchEmoji("zzzz")).toEqual([]);
    const list = [{ emoji: "👍", count: 1, people: ["Awa"] }];
    const added = toggleReaction(list, "👍", "Moi");
    expect(added[0]).toMatchObject({ count: 2, mine: true });
    expect(toggleReaction(added, "👍", "Moi")[0]).toMatchObject({ count: 1, mine: false });
    expect(toggleReaction([{ emoji: "🎉", count: 1, mine: true, people: ["Moi"] }], "🎉", "Moi")).toEqual([]);
    expect(toggleReaction([], "🔥")).toEqual([{ emoji: "🔥", count: 1, mine: true, people: ["Toi"] }]);
  });

  it("burndown: ideal line, days and pace", () => {
    expect(idealLine(10, 3)).toEqual([10, 5, 0]);
    expect(sprintDays({ start: "2026-12-07", end: "2026-12-20" })).toBe(14);
    expect(burndownPace(10, 3, [10, 7])).toEqual({ day: 1, gap: 2, late: true });
    expect(burndownPace(10, 3, [10, 4]).late).toBe(false);
  });

  it("voice ring offset", () => {
    const c = 2 * Math.PI * 10;
    expect(ringOffset(0, 10)).toBeCloseTo(c);
    expect(ringOffset(1, 10)).toBeCloseTo(0);
    expect(ringOffset(2, 10)).toBeCloseTo(0);
  });

  it("markdown: blocks and inline marks, unsafe links stay text", () => {
    const b = parseMarkdown("# Titre\n\nUn **gras** et *italique*.\n\n- un\n- deux\n\n1. a\n2. b\n\n> cité\n\n```\ncode\n```\n\n---");
    expect(b.map((x) => x.t)).toEqual(["h", "p", "ul", "ol", "quote", "code", "hr"]);
    expect(parseInline("a **b** c")).toEqual([{ t: "text", v: "a " }, { t: "strong", c: [{ t: "text", v: "b" }] }, { t: "text", v: " c" }]);
    expect(parseInline("[x](https://a.b)")[0]).toMatchObject({ t: "link", href: "https://a.b" });
    expect(parseInline("[x](javascript:alert(1))")[0]).toMatchObject({ t: "text" });
    expect(wordCount("# Un titre\n\n- deux mots")).toBe(4);
  });

  it("toolbar edits wrap the selection or prefix the lines", () => {
    expect(wrapSelection("un mot ici", 3, 6, "**")).toEqual({ text: "un **mot** ici", start: 5, end: 8 });
    expect(wrapSelection("ab", 1, 1, "*").text).toBe("a*texte*b");
    expect(prefixLines("un\ndeux\ntrois", 4, 9, "- ").text).toBe("un\n- deux\n- trois");
  });
});
