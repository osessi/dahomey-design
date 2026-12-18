import { describe, expect, it } from "vitest";
import {
  deltaE,
  evenStops,
  extractPalette,
  gradientCss,
  gradientDeclaration,
  gradientFromColors,
  gradientJsx,
  gradientTailwind,
  gradientToJson,
  harmonious,
  HARMONY_RULES,
  hexToOklab,
  hexToOklch,
  isSafeColor,
  meshColorAt,
  meshLayout,
  mixOklab,
  normalizeGradient,
  oklabToHex,
  oklch,
  parseGradientJson,
  prefersDarkText,
  smoothStops,
  type Gradient,
} from "@/components/dahomey/lumieres/gradient-core";

const linear = (colors: string[], angle = 90): Gradient => normalizeGradient({ kind: "linear", angle, stops: evenStops(colors) });

describe("colour maths", () => {
  it("round-trips hex through OKLab", () => {
    for (const c of ["#000000", "#ffffff", "#c4521a", "#3172e0", "#238052"]) expect(oklabToHex(hexToOklab(c)!)).toBe(c);
  });

  it("reads OKLCH back from hex and keeps out-of-gamut colours in sRGB with their hue", () => {
    const vivid = oklch(0.7, 0.4, 145);
    expect(vivid).toMatch(/^#[0-9a-f]{6}$/);
    const [, , h] = hexToOklch(vivid)!;
    expect(Math.abs(h - 145)).toBeLessThan(3);
  });

  it("mixes in OKLab: the midpoint of blue and yellow is not grey", () => {
    const mid = mixOklab("#0000ff", "#ffff00", 0.5);
    const [, c] = hexToOklch(mid)!;
    expect(c).toBeGreaterThan(0.02);
    expect(deltaE(mid, "#808080")).toBeGreaterThan(0.05);
  });

  it("chooses dark text on light colours and light text on dark ones", () => {
    expect(prefersDarkText(["#f6f1e8", "#efe6d8"])).toBe(true);
    expect(prefersDarkText(["#14171a", "#2b2a6b"])).toBe(false);
  });
});

describe("normalizeGradient", () => {
  it("clamps, sorts and caps", () => {
    const g = normalizeGradient({
      kind: "linear",
      angle: -90,
      stops: [
        { color: "#fff", at: 140 },
        { color: "#000", at: -5 },
      ],
    });
    expect(g.angle).toBe(270);
    expect(g.stops.map((s) => s.at)).toEqual([0, 100]);
    expect(g.stops[0].color).toBe("#000");
    const many = normalizeGradient({ kind: "mesh", points: Array.from({ length: 12 }, () => ({ color: "#123456", x: 200, y: -3 })) });
    expect(many.points).toHaveLength(8);
    expect(many.points[0]).toEqual({ color: "#123456", x: 150, y: -3 });
  });

  it("falls back to a linear gradient for an unknown kind", () => {
    expect(normalizeGradient({ kind: "spiral" as never }).kind).toBe("linear");
  });
});

describe("CSS, Tailwind and JSX output", () => {
  it("writes each kind", () => {
    expect(gradientCss(linear(["#c4521a", "#b04a18"]), { oklab: false })).toBe("linear-gradient(90deg, #c4521a 0%, #b04a18 100%)");
    expect(gradientCss(normalizeGradient({ kind: "radial", shape: "circle", center: { x: 30, y: 70 }, stops: evenStops(["#fff", "#000"]) }))).toBe(
      "radial-gradient(in oklab circle at 30% 70%, #fff 0%, #000 100%)",
    );
    expect(gradientCss(normalizeGradient({ kind: "conic", angle: 45, stops: evenStops(["#fff", "#000", "#fff"]) }))).toBe(
      "conic-gradient(in oklab from 45deg at 50% 50%, #fff 0%, #000 50%, #fff 100%)",
    );
    const mesh = gradientCss(
      normalizeGradient({
        kind: "mesh",
        points: [
          { color: "#111111", x: 10, y: 20 },
          { color: "#eeeeee", x: 80, y: 90 },
        ],
      }),
    );
    expect(mesh).toContain("radial-gradient(in oklab 70% 80.5% at 80% 90%, #eeeeee 0%, color-mix(in oklab, #eeeeee 62%, transparent) 28%");
    expect(mesh.endsWith(", #111111")).toBe(true);
  });

  it("adds OKLab midpoints only where sRGB would turn muddy", () => {
    expect(smoothStops(evenStops(["#c4521a", "#b04a18"]))).toHaveLength(2);
    const smoothed = smoothStops(evenStops(["#0000ff", "#ffff00"]));
    expect(smoothed.length).toBeGreaterThan(2);
    expect(smoothed.map((s) => s.at)).toEqual([...smoothed.map((s) => s.at)].sort((a, b) => a - b));
    // Theme variables pass through untouched.
    expect(smoothStops(evenStops(["var(--primary)", "#ffff00"]))).toHaveLength(2);
  });

  it("writes Tailwind arbitrary values without spaces", () => {
    expect(gradientTailwind(linear(["#c4521a", "#b04a18"]), { oklab: false })).toBe("bg-[linear-gradient(90deg,#c4521a_0%,#b04a18_100%)]");
    expect(gradientTailwind(linear(["#c4521a", "#b04a18"]))).toBe("bg-[linear-gradient(in_oklab_90deg,#c4521a_0%,#b04a18_100%)]");
    const mesh = gradientTailwind(gradientFromColors(["#111111", "#222222", "#333333"], "mesh"));
    expect(mesh.split(" ")).toHaveLength(2);
    expect(mesh).not.toMatch(/\[[^\]]* [^\]]*\]/);
  });

  it("writes a declaration with a plain fallback colour, and JSX", () => {
    const decl = gradientDeclaration(linear(["#000000", "#ffffff"]));
    const lines = decl.split("\n");
    expect(lines[0]).toMatch(/^background-color: #[0-9a-f]{6};$/);
    expect(lines[1]).toMatch(/^background: linear-gradient\(90deg/);
    expect(lines[2]).toMatch(/^background: linear-gradient\(in oklab 90deg/);
    expect(gradientJsx(linear(["#000000", "#ffffff"]))).toContain('style={{ background: "linear-gradient(');
  });
});

describe("JSON", () => {
  it("round-trips every kind", () => {
    for (const kind of ["linear", "radial", "conic", "mesh"] as const) {
      const g = gradientFromColors(["#c4521a", "#6f60e6", "#3d9a8b"], kind, { seed: 4 });
      const back = parseGradientJson(gradientToJson(g, "Essai"));
      expect(back.ok).toBe(true);
      if (back.ok) {
        expect(back.name).toBe("Essai");
        expect(gradientCss(back.gradient)).toBe(gradientCss(g));
      }
    }
  });

  it("rejects broken or unsafe documents", () => {
    expect(parseGradientJson("{")).toEqual({ ok: false, error: "invalid-json" });
    expect(parseGradientJson("[]")).toEqual({ ok: false, error: "not-an-object" });
    expect(parseGradientJson('{"kind":"spiral"}')).toEqual({ ok: false, error: "unknown-kind" });
    expect(parseGradientJson('{"kind":"linear","stops":[{"color":"#fff","at":0}]}')).toEqual({ ok: false, error: "color-count" });
    expect(parseGradientJson('{"kind":"linear","stops":[{"color":"url(x)","at":0},{"color":"#000","at":100}]}')).toEqual({ ok: false, error: "bad-color" });
    expect(parseGradientJson('{"kind":"mesh","stops":[]}')).toEqual({ ok: false, error: "missing-points" });
  });

  it("accepts only plain colours", () => {
    for (const ok of ["#abc", "#aabbcc", "var(--primary)", "oklch(0.7 0.1 30)", "rgb(10, 20, 30)", "transparent"]) expect(isSafeColor(ok), ok).toBe(true);
    for (const bad of ["url(javascript:x)", "red; color: blue", "expression(alert(1))", "}"]) expect(isSafeColor(bad), bad).toBe(false);
  });
});

describe("harmonious palettes", () => {
  it("is deterministic and returns the count asked for, within 2..8", () => {
    for (const rule of HARMONY_RULES) {
      expect(harmonious(rule, 4, 42)).toEqual(harmonious(rule, 4, 42));
      expect(harmonious(rule, 1, 1)).toHaveLength(2);
      expect(harmonious(rule, 20, 1)).toHaveLength(8);
    }
    expect(harmonious("triadic", 3, 1)).not.toEqual(harmonious("triadic", 3, 2));
  });

  it("follows its hue rule", () => {
    const [a, b] = harmonious("complementary", 2, 9).map((c) => hexToOklch(c)![2]);
    const gap = Math.abs(((b - a + 720) % 360) - 180);
    expect(gap).toBeLessThan(15);
    const mono = harmonious("monochrome", 4, 9).map((c) => hexToOklch(c)!);
    const hues = mono.map((x) => x[2]);
    expect(Math.max(...hues) - Math.min(...hues)).toBeLessThan(15);
    // A light ramp: each step lighter than the last.
    for (let i = 1; i < mono.length; i++) expect(mono[i][0]).toBeGreaterThan(mono[i - 1][0]);
  });
});

describe("mesh", () => {
  it("lays points out inside the frame, the same for the same seed", () => {
    const a = meshLayout(6, 3);
    expect(a).toEqual(meshLayout(6, 3));
    for (const p of a) {
      expect(p.x).toBeGreaterThanOrEqual(4);
      expect(p.x).toBeLessThanOrEqual(96);
    }
  });

  it("is each point's own colour at that point", () => {
    const pts = [
      { lab: hexToOklab("#ff0000")!, x: 10, y: 10 },
      { lab: hexToOklab("#0000ff")!, x: 90, y: 90 },
    ];
    expect(deltaE(oklabToHex(meshColorAt(pts, 10, 10)), "#ff0000")).toBeLessThan(0.08);
    expect(deltaE(oklabToHex(meshColorAt(pts, 90, 90)), "#0000ff")).toBeLessThan(0.08);
  });
});

describe("extractPalette", () => {
  it("finds the colours of an image, light to dark, skipping transparent pixels", () => {
    const px: number[] = [];
    const push = (r: number, g: number, b: number, a = 255, n = 300) => {
      for (let i = 0; i < n; i++) px.push(r, g, b, a);
    };
    push(240, 230, 210);
    push(196, 82, 26);
    push(20, 24, 40);
    push(0, 255, 0, 0, 500);
    const palette = extractPalette(px, 3);
    expect(palette).toHaveLength(3);
    expect(deltaE(palette[0], "#f0e6d2")).toBeLessThan(0.02);
    expect(deltaE(palette[1], "#c4521a")).toBeLessThan(0.02);
    expect(deltaE(palette[2], "#141828")).toBeLessThan(0.02);
    expect(extractPalette([0, 0, 0, 0])).toEqual([]);
  });
});

describe("computed colours", () => {
  it("reads what color-mix() computes to", async () => {
    const { parseComputedColor } = await import("@/components/dahomey/lumieres/mesh-gradient-gl");
    expect(parseComputedColor("oklab(0.627955 0.224863 0.125846)")).toBe("#ff0000");
    expect(parseComputedColor("oklch(62.8% 0.2577 29.23)")).toBe("#ff0000");
    expect(parseComputedColor("color(srgb 1 0 0 / 0.5)")).toBe("#ff0000");
    expect(parseComputedColor("rgb(255, 0, 0)")).toBeNull();
  });
});
