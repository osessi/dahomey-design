import { describe, expect, it } from "vitest";
import {
  closestEdge,
  formatElapsed,
  invoiceAt,
  linesTotal,
  orbitPoints,
  pipelineAt,
  ringText,
  scrollRatio,
  spokenElapsed,
  stageTotals,
  trialState,
  workflowAt,
  wrapIndex,
} from "../refined-core";

const DAY = 86_400_000;

describe("refined-core", () => {
  it("wraps indices both ways", () => {
    expect(wrapIndex(5, 4)).toBe(1);
    expect(wrapIndex(-1, 4)).toBe(3);
    expect(wrapIndex(3, 0)).toBe(0);
  });

  it("finds the edge a pointer is nearest to", () => {
    expect(closestEdge(10, 100)).toBe("top");
    expect(closestEdge(60, 100)).toBe("bottom");
  });

  it("reads scroll progress, 0 when nothing scrolls", () => {
    expect(scrollRatio(0, 1000, 500)).toBe(0);
    expect(scrollRatio(250, 1000, 500)).toBe(0.5);
    expect(scrollRatio(900, 1000, 500)).toBe(1);
    expect(scrollRatio(10, 400, 500)).toBe(0);
  });

  it("counts trial days: a started day counts, tone tightens, then over", () => {
    const now = new Date("2026-12-14T10:00:00Z");
    expect(trialState(now.getTime() + 9 * DAY, now, 14)).toMatchObject({ daysLeft: 9, tone: "calm", expired: false });
    expect(trialState(now.getTime() + 4.2 * DAY, now, 14)).toMatchObject({ daysLeft: 5, tone: "soon" });
    expect(trialState(now.getTime() + 2 * DAY, now, 14)).toMatchObject({ daysLeft: 2, tone: "urgent" });
    const over = trialState(now.getTime() - DAY, now, 14);
    expect(over).toMatchObject({ daysLeft: 0, tone: "over", expired: true, used: 1 });
    expect(trialState(now.getTime() + 7 * DAY, now, 14).used).toBe(0.5);
  });

  it("writes durations as a clock and in words", () => {
    expect(formatElapsed(252_000)).toBe("04:12");
    expect(formatElapsed(3_852_000)).toBe("1:04:12");
    expect(formatElapsed(-5)).toBe("00:00");
    expect(spokenElapsed(252_000)).toBe("4 min 12 s");
    expect(spokenElapsed(3_605_000)).toBe("1 h 5 s");
  });

  it("spreads orbit points from 12 o'clock, clockwise", () => {
    const [a, b, c, d] = orbitPoints(4, 40);
    expect(a).toMatchObject({ x: 50, y: 10 });
    expect(b).toMatchObject({ x: 90, y: 50 });
    expect(c).toMatchObject({ x: 50, y: 90 });
    expect(d).toMatchObject({ x: 10, y: 50 });
  });

  it("repeats ring text until it fills the ring", () => {
    const t = ringText("RGPD", 40);
    expect(t.length).toBeGreaterThanOrEqual(40);
    expect(t.startsWith("RGPD · ")).toBe(true);
    expect(ringText("  ")).toBe("");
  });

  it("plays the pipeline script and loops back to the start", () => {
    const deals = [
      { id: "a", name: "A", amount: 100, stage: "lead" },
      { id: "b", name: "B", amount: 200, stage: "lead" },
    ];
    const moves = [
      { id: "a", to: "won" },
      { id: "b", to: "won" },
    ];
    expect(stageTotals(pipelineAt(deals, moves, 0), ["lead", "won"])).toEqual({ lead: 300, won: 0 });
    expect(stageTotals(pipelineAt(deals, moves, 1), ["lead", "won"])).toEqual({ lead: 200, won: 100 });
    expect(pipelineAt(deals, moves, 2)[0].id).toBe("b");
    expect(pipelineAt(deals, moves, 3)).toEqual(deals);
    expect(deals[0].stage).toBe("lead");
  });

  it("scripts the invoice: lines, sent, paid, then again", () => {
    expect(invoiceAt(3, 0)).toEqual({ lines: 1, phase: "drafting" });
    expect(invoiceAt(3, 2)).toEqual({ lines: 3, phase: "drafting" });
    expect(invoiceAt(3, 3)).toEqual({ lines: 3, phase: "sent" });
    expect(invoiceAt(3, 4)).toEqual({ lines: 3, phase: "paid" });
    expect(invoiceAt(3, 6)).toEqual({ lines: 1, phase: "drafting" });
    expect(linesTotal([{ label: "x", quantity: 3, unit: 1999 }, { label: "y", quantity: 1, unit: 1 }], 1)).toBe(5997);
  });

  it("scripts the workflow: one node at a time, then a rest", () => {
    expect(workflowAt(3, 0)).toEqual({ active: 0, done: 0 });
    expect(workflowAt(3, 2)).toEqual({ active: 2, done: 2 });
    expect(workflowAt(3, 3)).toEqual({ active: -1, done: 3 });
    expect(workflowAt(3, 4)).toEqual({ active: 0, done: 0 });
  });
});
