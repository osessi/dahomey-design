import { describe, expect, it } from "vitest";
import { scramble } from "../decode-text";
import { currentStep } from "../progress-steps";
import { titleLines } from "../reveal-title";
import { viewTransitionCss } from "../route-transition";
import { streamTokens, wordsAt } from "../streaming-text";
import { segments } from "../text-effect";
import { blobPath } from "../thinking-indicator";
import { TYPE_TIMING, typeFrame } from "../typed-eyebrow";

describe("typeFrame", () => {
  const t = { type: 10, hold: 100, erase: 5, gap: 50 };

  it("types, holds, erases, waits, then moves to the next phrase", () => {
    expect(typeFrame(["abc", "de"], 0, t)).toEqual({ index: 0, text: "a", phase: "type" });
    expect(typeFrame(["abc", "de"], 25, t)).toEqual({ index: 0, text: "abc", phase: "type" });
    expect(typeFrame(["abc", "de"], 30, t)).toEqual({ index: 0, text: "abc", phase: "hold" });
    expect(typeFrame(["abc", "de"], 130, t).phase).toBe("erase");
    expect(typeFrame(["abc", "de"], 146, t)).toEqual({ index: 0, text: "", phase: "gap" });
    // abc spans 3*10 + 100 + 3*5 + 50 = 195 ms.
    expect(typeFrame(["abc", "de"], 195, t)).toEqual({ index: 1, text: "d", phase: "type" });
  });

  it("loops, and is a pure function of time", () => {
    const span = 3 * 15 + 150 + 2 * 15 + 150;
    expect(typeFrame(["abc", "de"], span + 5, t)).toEqual(typeFrame(["abc", "de"], 5, t));
    expect(typeFrame(["abc"], -10, t).phase).toBeDefined();
  });

  it("counts accented and astral characters as one", () => {
    expect(typeFrame(["été"], 15, t).text).toBe("ét");
  });

  it("handles no phrase", () => {
    expect(typeFrame([], 100)).toEqual({ index: 0, text: "", phase: "gap" });
    expect(TYPE_TIMING.type).toBeGreaterThan(0);
  });
});

describe("scramble", () => {
  it("keeps length, spaces and punctuation, and lands on the text", () => {
    const out = scramble("HELLO, WORLD", 0.3, 4);
    expect(out).toHaveLength(12);
    expect(out[5]).toBe(",");
    expect(out[6]).toBe(" ");
    expect(scramble("HELLO, WORLD", 1, 9)).toBe("HELLO, WORLD");
  });

  it("settles from the left as progress grows", () => {
    expect(scramble("ABCDEFGHIJ", 0.9, 1).slice(0, 8)).toBe("ABCDEFGH");
  });

  it("is deterministic for a given tick and changes between ticks", () => {
    expect(scramble("ABCDEFGHIJ", 0, 3)).toBe(scramble("ABCDEFGHIJ", 0, 3));
    expect(scramble("ABCDEFGHIJ", 0, 3)).not.toBe(scramble("ABCDEFGHIJ", 0, 4));
  });
});

describe("currentStep", () => {
  it("advances one step per interval and holds the last until done", () => {
    expect(currentStep(4, 0, 1000, false)).toBe(0);
    expect(currentStep(4, 2500, 1000, false)).toBe(2);
    expect(currentStep(4, 99_000, 1000, false)).toBe(3);
    expect(currentStep(4, 99_000, 1000, true)).toBe(4);
  });

  it("never finishes before the steps have been shown", () => {
    expect(currentStep(4, 500, 1000, true)).toBe(0);
    expect(currentStep(0, 500, 1000, true)).toBe(0);
  });
});

describe("streaming text", () => {
  it("splits words and keeps the whitespace between them", () => {
    expect(streamTokens("Un  mot\nde plus")).toEqual([
      { kind: "word", text: "Un" },
      { kind: "space", text: "  " },
      { kind: "word", text: "mot" },
      { kind: "space", text: "\n" },
      { kind: "word", text: "de" },
      { kind: "space", text: " " },
      { kind: "word", text: "plus" },
    ]);
  });

  it("schedules words against the start time", () => {
    expect(wordsAt(-1, 50, 10)).toBe(0);
    expect(wordsAt(0, 50, 10)).toBe(1);
    expect(wordsAt(149, 50, 10)).toBe(3);
    expect(wordsAt(10_000, 50, 10)).toBe(10);
  });
});

describe("text pieces", () => {
  it("cuts a title after each sentence, or takes the given lines", () => {
    expect(titleLines("Un titre. Deux lignes !")).toEqual(["Un titre.", "Deux lignes !"]);
    expect(titleLines(["A", "", "B"])).toEqual(["A", "B"]);
  });

  it("splits text into words with spaces, or into lines", () => {
    expect(segments("a b", "word")).toEqual(["a", " ", "b"]);
    expect(segments("a\nb", "line")).toEqual(["a", "b"]);
  });
});

describe("blobPath", () => {
  it("draws a closed path with the same commands whatever the radii, so shapes morph", () => {
    const a = blobPath([7, 7, 7, 7]);
    const b = blobPath([8, 6, 8, 6]);
    expect(a.startsWith("M")).toBe(true);
    expect(a.endsWith("Z")).toBe(true);
    expect(a.replace(/[-\d.]+/g, "")).toBe(b.replace(/[-\d.]+/g, ""));
  });
});

describe("viewTransitionCss", () => {
  it("names the region's old and new snapshots, and stops under reduced motion", () => {
    const css = viewTransitionCss("dh-route-x", "slide");
    expect(css).toContain("::view-transition-old(dh-route-x)");
    expect(css).toContain("::view-transition-new(dh-route-x)");
    expect(css).toContain("translateX(28px)");
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\{[^}]*animation:none/);
  });
});
