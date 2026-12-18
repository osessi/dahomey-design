// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { revealRadius, withThemeTransition } from "./theme-transition";

describe("revealRadius", () => {
  it("reaches the farthest corner", () => {
    expect(revealRadius(0, 0, 300, 400)).toBe(500);
    expect(revealRadius(300, 400, 300, 400)).toBe(500);
    expect(revealRadius(150, 200, 300, 400)).toBe(250);
  });
});

describe("withThemeTransition", () => {
  it("applies the change directly without the View Transitions API", () => {
    const change = vi.fn();
    withThemeTransition(change, { clientX: 10, clientY: 10 });
    expect(change).toHaveBeenCalledOnce();
  });

  it("skips the transition under reduced motion", () => {
    const start = vi.fn();
    const doc = document as unknown as { startViewTransition?: unknown };
    doc.startViewTransition = start;
    const matchMedia = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: q.includes("reduce") })) as typeof window.matchMedia;
    const change = vi.fn();
    withThemeTransition(change);
    expect(change).toHaveBeenCalledOnce();
    expect(start).not.toHaveBeenCalled();
    window.matchMedia = matchMedia;
    delete doc.startViewTransition;
  });
});
