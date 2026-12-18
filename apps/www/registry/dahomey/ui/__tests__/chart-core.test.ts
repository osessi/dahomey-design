import { describe, expect, it } from "vitest";
import {
  dayKey,
  delta,
  describeSeries,
  formatCompact,
  formatPercent,
  formatValue,
  heatLevel,
  heatWeeks,
  nearestIndex,
  niceScale,
  percentages,
  seriesColor,
  stackExtent,
  stackSeries,
  thinTicks,
  toDay,
} from "@/registry/dahomey/ui/charts/chart-core";

const NNBSP = " ";

describe("formatting (fr-FR)", () => {
  it("groups thousands with a narrow no-break space and uses a decimal comma", () => {
    expect(formatValue(12480)).toBe(`12${NNBSP}480`);
    expect(formatValue(4.5, { suffix: " %" })).toBe("4,5 %");
    expect(formatValue(1999.5, { decimals: 2, suffix: " €" })).toBe(`1${NNBSP}999,50 €`);
  });

  it("uses a function format as is", () => {
    expect(formatValue(3, (v) => `${v} pts`)).toBe("3 pts");
    expect(formatCompact(3, (v) => `${v} pts`)).toBe("3 pts");
  });

  it("writes axis values short from ten thousand", () => {
    expect(formatCompact(9500)).toBe(`9${NNBSP}500`);
    expect(formatCompact(12_500)).toMatch(/^12,5\sk$/);
    expect(formatCompact(1_200_000, { suffix: " €" })).toMatch(/^1,2\sM €$/);
    expect(formatCompact(2.5)).toBe("2,5");
  });

  it("formats ratios as percentages", () => {
    expect(formatPercent(0.124)).toBe("12,4 %");
    expect(formatPercent(0.5)).toBe("50 %");
    expect(formatPercent(0.124, 1, "en-US")).toBe("12.4%");
  });
});

describe("scales", () => {
  it("includes zero and rounds the domain", () => {
    const s = niceScale([12, 87, 43]);
    expect(s.domain).toEqual([0, 100]);
    expect(s.ticks[0]).toBe(0);
    expect(s.ticks.at(-1)).toBe(100);
  });

  it("goes below zero for negative values", () => {
    const s = niceScale([-14, 30]);
    expect(s.domain[0]).toBeLessThan(-14);
    expect(s.ticks).toContain(0);
  });

  it("never returns an empty domain", () => {
    expect(niceScale([]).domain).toEqual([0, 1]);
    expect(niceScale([0, 0]).domain).toEqual([0, 1]);
  });

  it("finds the nearest position", () => {
    expect(nearestIndex([0, 10, 20, 30], 14)).toBe(1);
    expect(nearestIndex([0, 10, 20, 30], 16)).toBe(2);
    expect(nearestIndex([0, 10, 20, 30], -5)).toBe(0);
    expect(nearestIndex([0, 10, 20, 30], 99)).toBe(3);
    expect(nearestIndex([], 4)).toBe(-1);
  });

  it("thins tick labels so they fit, keeping the first and last", () => {
    expect(thinTicks(12, 1200, 50)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    const few = thinTicks(30, 300, 50);
    expect(few[0]).toBe(0);
    expect(few.at(-1)).toBe(29);
    for (let i = 1; i < few.length; i++) expect(few[i] - few[i - 1]).toBeGreaterThanOrEqual(3);
    // 30 days in 5 slots: 0, 6, 12, 18, then 29 replaces 24 rather than crowding it.
    expect(thinTicks(30, 540, 108)).toEqual([0, 6, 12, 18, 29]);
  });
});

describe("stacking", () => {
  const series = [
    { key: "a", label: "A" },
    { key: "b", label: "B" },
  ];

  it("stacks positive values up and negative values down", () => {
    const [row] = stackSeries([{ x: "1", a: 3, b: 2 }], series);
    expect(row).toEqual([
      { y0: 0, y1: 3, value: 3 },
      { y0: 3, y1: 5, value: 2 },
    ]);
    const [neg] = stackSeries([{ x: "1", a: 3, b: -2 }], series);
    expect(neg[1]).toEqual({ y0: -2, y1: 0, value: -2 });
    expect(Math.min(...stackExtent([neg]))).toBe(-2);
  });

  it("treats a missing value as an empty segment", () => {
    const [row] = stackSeries([{ x: "1", a: null, b: 4 }], series);
    expect(row[0]).toEqual({ y0: 0, y1: 0, value: 0 });
    expect(row[1]).toEqual({ y0: 0, y1: 4, value: 4 });
  });
});

describe("deltas and percentages", () => {
  it("computes the change from the previous value", () => {
    expect(delta(120, 100)).toEqual({ ratio: 0.2, direction: "up" });
    expect(delta(80, 100)).toEqual({ ratio: -0.2, direction: "down" });
    expect(delta(100, 100)?.direction).toBe("flat");
    expect(delta(5, 0)).toBeNull();
    expect(delta(5, undefined)).toBeNull();
  });

  it("gives percentages that add up to 100", () => {
    const p = percentages([1, 1, 1]);
    expect(p.reduce((a, b) => a + b, 0)).toBe(100);
    expect(p.sort()).toEqual([33, 33, 34]);
    expect(percentages([0, 0])).toEqual([0, 0]);
    expect(percentages([2, 1], 1).reduce((a, b) => a + b, 0)).toBeCloseTo(100);
  });
});

describe("colours", () => {
  it("takes the theme colours in order, then loops", () => {
    expect(seriesColor(0)).toBe("var(--primary)");
    expect(seriesColor(1)).toContain("--brand-2");
    expect(seriesColor(5)).toBe("var(--primary)");
    expect(seriesColor(0, "red")).toBe("red");
  });
});

describe("heatmap", () => {
  it("lays weeks out Monday first, with days outside the range left empty", () => {
    // 3 Dec 2026 is a Thursday.
    const weeks = heatWeeks(toDay("2026-12-03"), toDay("2026-12-09"), new Map([["2026-12-04", 7]]));
    expect(weeks).toHaveLength(2);
    expect(weeks[0].slice(0, 3)).toEqual([null, null, null]);
    expect(weeks[0][3]?.key).toBe("2026-12-03");
    expect(weeks[0][4]?.value).toBe(7);
    expect(weeks[1][2]?.key).toBe("2026-12-09");
    expect(weeks[1][3]).toBeNull();
  });

  it("parses days as local dates", () => {
    expect(dayKey(toDay("2026-03-29"))).toBe("2026-03-29");
  });

  it("puts any activity on level 1 or more", () => {
    expect(heatLevel(null, 10)).toBe(0);
    expect(heatLevel(0, 10)).toBe(0);
    expect(heatLevel(0.1, 10)).toBe(1);
    expect(heatLevel(10, 10)).toBe(4);
    expect(heatLevel(50, 10)).toBe(4);
  });
});

describe("summary", () => {
  it("says the range, the first, last and peak value of each series", () => {
    const text = describeSeries(
      [
        { mois: "janv.", v: 10 },
        { mois: "févr.", v: 30 },
        { mois: "mars", v: 20 },
      ],
      "mois",
      [{ key: "v", label: "Visites" }],
    );
    expect(text).toBe("de janv. à mars. Visites : de 10 à 20, au plus haut 30 (févr.).");
  });
});
