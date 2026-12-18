import { describe, expect, it } from "vitest";
import { decimalsOf, formatNumber, glyphKeys, glyphs } from "../format-number";

// fr-FR groups with a narrow no-break space (U+202F) and uses a decimal comma.
const NNBSP = " ";

describe("formatNumber", () => {
  it("groups thousands in French by default", () => {
    expect(formatNumber(1234567)).toBe(`1${NNBSP}234${NNBSP}567`);
  });

  it("keeps the decimals the value has, up to two", () => {
    expect(formatNumber(12.5)).toBe("12,5");
    expect(formatNumber(3.14159)).toBe("3,14");
    expect(formatNumber(7)).toBe("7");
  });

  it("honours fixed decimals, prefix, suffix and other locales", () => {
    expect(formatNumber(1200, { locale: "en-US", decimals: 2, prefix: "$" })).toBe("$1,200.00");
    expect(formatNumber(98.4, { suffix: " %" })).toBe("98,4 %");
    expect(formatNumber(1200, { grouping: false })).toBe("1200");
  });

  it("reads a value that is not finite as 0", () => {
    expect(formatNumber(Number.NaN)).toBe("0");
    expect(formatNumber(Number.POSITIVE_INFINITY, { suffix: " k" })).toBe("0 k");
  });

  it("formats negative numbers", () => {
    expect(formatNumber(-42, { locale: "en-US" })).toBe("-42");
  });
});

describe("decimalsOf", () => {
  it("counts decimals, capped", () => {
    expect(decimalsOf(1)).toBe(0);
    expect(decimalsOf(1.25)).toBe(2);
    expect(decimalsOf(1.255, 3)).toBe(3);
    expect(decimalsOf(1e-7, 2)).toBe(2);
    expect(decimalsOf(Number.NaN)).toBe(0);
  });
});

describe("glyphs and glyphKeys", () => {
  it("splits digits from symbols", () => {
    expect(glyphs("1,2%")).toEqual([
      { kind: "digit", digit: 1 },
      { kind: "symbol", char: "," },
      { kind: "digit", digit: 2 },
      { kind: "symbol", char: "%" },
    ]);
  });

  it("keys columns from the right, so the units keep their key when the number grows", () => {
    expect(glyphKeys(glyphs("12"))).toEqual(["d1", "d0"]);
    expect(glyphKeys(glyphs("120"))).toEqual(["d2", "d1", "d0"]);
    expect(glyphKeys(glyphs("1 200"))).toEqual(["d3", "s0", "d2", "d1", "d0"]);
  });
});
