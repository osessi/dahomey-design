import { describe, expect, it } from "vitest";
import { contrastRatio, onColor } from "./contrast";

describe("contrastRatio", () => {
  it("is 21 for black on white", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
  });

  it("is symmetric and 1 for identical colours", () => {
    expect(contrastRatio("#e0692b", "#e0692b")).toBeCloseTo(1, 5);
    expect(contrastRatio("#ffffff", "#3172e0")).toBeCloseTo(
      contrastRatio("#3172e0", "#ffffff"),
      10,
    );
  });

  it("rejects malformed colours", () => {
    expect(() => contrastRatio("red", "#ffffff")).toThrow();
  });
});

describe("onColor", () => {
  it("picks dark text on light colours", () => {
    expect(onColor("#e9eef2")).toBe("#0d0e0b");
    expect(onColor("#ffffff")).toBe("#0d0e0b");
  });

  it("picks white text on dark colours", () => {
    expect(onColor("#14171a")).toBe("#ffffff");
    expect(onColor("#000000")).toBe("#ffffff");
  });

  it("returns the option with the higher contrast", () => {
    for (const hex of ["#c4521a", "#238052", "#3172e0", "#6f60e6"]) {
      const chosen = contrastRatio(hex, onColor(hex));
      expect(chosen).toBeGreaterThanOrEqual(contrastRatio(hex, "#ffffff"));
      expect(chosen).toBeGreaterThanOrEqual(contrastRatio(hex, "#0d0e0b"));
    }
  });
});
