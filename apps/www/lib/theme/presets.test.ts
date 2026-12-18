import { describe, expect, it } from "vitest";
import { contrastRatio, onColor } from "./contrast";
import { PRESET_IDS, PRESETS, isHex, isPresetId } from "./presets";

const HEX = /^#[0-9a-f]{6}$/;

describe("PRESETS", () => {
  it("has ten presets", () => {
    expect(Object.keys(PRESETS).length).toBe(10);
    expect(PRESET_IDS).toEqual(Object.keys(PRESETS));
  });

  it("keeps the four validated presets verbatim", () => {
    expect(PRESETS.laterite.dark).toEqual({ primary: "#c4521a", brand2: "#6f60e6", brand3: "#3d9a8b" });
    expect(PRESETS.laterite.light).toEqual(PRESETS.laterite.dark);
    expect(PRESETS.kente.dark).toEqual({ primary: "#238052", brand2: "#d4542f", brand3: "#e0b13b" });
    expect(PRESETS.kente.light).toEqual(PRESETS.kente.dark);
    expect(PRESETS.ouidah.dark).toEqual({ primary: "#3172e0", brand2: "#36a7a0", brand3: "#e0692b" });
    expect(PRESETS.ouidah.light).toEqual(PRESETS.ouidah.dark);
    expect(PRESETS.encre.dark).toEqual({ primary: "#e9eef2", brand2: "#9aa6b2", brand3: "#6f60e6" });
    expect(PRESETS.encre.light).toEqual({ primary: "#14171a", brand2: "#9aa6b2", brand3: "#6f60e6" });
  });

  it("uses lowercase #rrggbb everywhere and has a label", () => {
    for (const id of PRESET_IDS) {
      expect(PRESETS[id].label.length).toBeGreaterThan(0);
      for (const mode of ["dark", "light"] as const) {
        for (const value of Object.values(PRESETS[id][mode])) {
          expect(value).toMatch(HEX);
        }
      }
    }
  });

  it.each(PRESET_IDS.flatMap((id) => [[id, "dark"], [id, "light"]] as const))(
    "%s (%s): text on primary has contrast >= 4.5",
    (id, mode) => {
      const { primary } = PRESETS[id][mode];
      expect(contrastRatio(primary, onColor(primary))).toBeGreaterThanOrEqual(4.5);
    },
  );
});

describe("white text on the deepened primaries", () => {
  it("laterite and kente use white text in both modes", () => {
    for (const id of ["laterite", "kente"] as const) {
      for (const mode of ["dark", "light"] as const) {
        expect(onColor(PRESETS[id][mode].primary)).toBe("#ffffff");
      }
    }
  });
});

describe("guards", () => {
  it("isPresetId", () => {
    expect(isPresetId("kente")).toBe(true);
    expect(isPresetId("gold")).toBe(false);
    expect(isPresetId(null)).toBe(false);
  });

  it("isHex", () => {
    expect(isHex("#a1b2c3")).toBe(true);
    expect(isHex("#A1B2C3")).toBe(true);
    expect(isHex("#abc")).toBe(false);
    expect(isHex("red;}")).toBe(false);
  });
});
