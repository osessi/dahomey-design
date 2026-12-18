import { describe, expect, it } from "vitest";
import { componentName, hexMix, layout, markOf, paint, pick, staggerMs, tether, toReact, toSvg, VIEW_H, VIEW_W, type Palette } from "./engine";
import neuralNetwork from "./figures/neural-network";
import type { Figure } from "./types";
import { ISO_STYLES } from "./types";

const PAL: Palette = { paper: "#000000", ink: "#ffffff", accent: "#ff0000", tone: "#0000ff" };

const sample: Figure = {
  slug: "sample-crate",
  title: "Caisse d'essai",
  description: "Une caisse et son couvercle.",
  category: "logistique",
  tags: ["caisse", "test", "carton"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [40, 30, 20] },
    { kind: "panel", face: "x", at: 40, rect: [5, 5, 25, 15], strong: true },
    { kind: "line", points: [[0, 0, 20], [40, 0, 20]] },
    { kind: "dots", points: [[40, 10, 10]], level: "on" },
    { kind: "box", at: [0, 0, 20], size: [40, 30, 4], group: "lid", tone: "accent" },
    { kind: "cyl", at: [60, 0, 0], radius: 6, h: 10, group: "can" },
  ],
  groups: { lid: { move: [0, 0, 10] }, can: { move: [10, 0, 0] } },
  mark: "can",
};

const svgOf = (style: (typeof ISO_STYLES)[number], extra = {}) => toSvg(sample, PAL, { style, ...extra });

describe("layout", () => {
  it("fits every pose, rest and moved, inside the 400 × 320 frame", () => {
    const lay = layout(sample);
    const [x0, y0, x1, y1] = lay.bounds;
    expect(x0).toBeGreaterThanOrEqual(0);
    expect(y0).toBeGreaterThanOrEqual(0);
    expect(x1).toBeLessThanOrEqual(VIEW_W);
    expect(y1).toBeLessThanOrEqual(VIEW_H);
    // Fills the frame on its tighter axis: 26 units of margin on each side.
    expect(Math.max(x1 - x0 - (VIEW_W - 52), y1 - y0 - (VIEW_H - 52))).toBeCloseTo(0, 5);
  });

  it("paints each solid as a body, a crease and a silhouette, in part order", () => {
    const roles = layout(sample).elements.map((e) => e.role);
    expect(roles.slice(0, 3)).toEqual(["body", "crease", "sil"]);
    expect(roles).toContain("detail");
    expect(roles).toContain("dot");
  });

  it("picks the group whose rest centre is nearest, and staggers by distance", () => {
    const lay = layout(sample);
    for (const g of lay.groups) expect(pick(lay, g.centre[0], g.centre[1])).toBe(g.id);
    expect(staggerMs(lay, "lid", "lid")).toBe(0);
    expect(staggerMs(lay, "can", "lid")).toBeGreaterThan(0);
    expect(staggerMs(lay, "can", "lid")).toBeLessThanOrEqual(240);
  });

  it("lights the mark at rest", () => {
    expect(markOf(sample)).toBe("can");
    expect(markOf({ ...sample, mark: undefined })).toBe("lid");
  });
});

describe("styles", () => {
  const body = { role: "body", tone: "base", group: null, d: "" } as const;
  const accentBody = { ...body, tone: "accent" } as const;
  const sil = { role: "sil", tone: "base", group: null, d: "" } as const;

  it("stroke: plates take the paper colour, silhouettes the ink, the chosen group the accent", () => {
    expect(paint(body, "stroke", PAL, hexMix, 1.25, false).fill).toBe("#000000");
    expect(paint(sil, "stroke", PAL, hexMix, 1.25, false)).toMatchObject({ stroke: "#ffffff", strokeWidth: 1.25 });
    expect(paint(sil, "stroke", PAL, hexMix, 1.25, true).stroke).toBe("#ff0000");
  });

  it("two-tone: accent parts are drawn in the accent", () => {
    expect(paint({ ...sil, tone: "accent" }, "two-tone", PAL, hexMix, 1, false).stroke).toBe("#ff0000");
    expect(paint(sil, "two-tone", PAL, hexMix, 1, false).stroke).toBe("#ffffff");
  });

  it("duotone: bodies take brand-2 at low strength over the paper", () => {
    expect(paint(body, "duotone", PAL, hexMix, 1, false).fill).toBe(hexMix("#0000ff", "#000000", 0.14));
    expect(paint(body, "duotone", PAL, hexMix, 1, false).fill).toBe("#000024");
  });

  it("fill: accent parts are filled with the accent, the rest with a light ink", () => {
    expect(paint(accentBody, "fill", PAL, hexMix, 1, false).fill).toBe("#ff0000");
    expect(paint(body, "fill", PAL, hexMix, 1, false).fill).toBe(hexMix("#ffffff", "#000000", 0.16));
  });

  it("dots: lines are dotted with round caps", () => {
    const p = paint(sil, "dots", PAL, hexMix, 1, false);
    expect(p.dash).toBe("0 2.6");
    expect(p.strokeWidth).toBeCloseTo(1.4);
    expect(svgOf("dots", { strokeWidth: 1 })).toContain('stroke-dasharray="0 2.6"');
    expect(svgOf("stroke")).not.toContain("stroke-dasharray");
  });

  it("every style gives a different drawing", () => {
    const outputs = new Set(ISO_STYLES.map((s) => svgOf(s)));
    expect(outputs.size).toBe(ISO_STYLES.length);
  });
});

describe("files", () => {
  it("toSvg writes a standalone SVG in concrete colours, with a title", () => {
    const svg = svgOf("stroke");
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320"')).toBe(true);
    expect(svg).toContain("<title>Caisse d'essai</title>");
    expect(svg).not.toContain("var(");
    expect(svg).toMatch(/<\/svg>$/);
  });

  it("toSvg mirrors and draws the chosen group moved", () => {
    expect(svgOf("stroke", { mirror: true })).toContain('transform="matrix(-1 0 0 1 400 0)"');
    const lid = layout(sample).groups.find((g) => g.id === "lid")!;
    expect(svgOf("stroke", { active: "lid" })).toContain(`transform="translate(${lid.offset[0]} ${lid.offset[1]})"`);
    expect(svgOf("stroke")).not.toContain("translate(");
  });

  it("toReact writes a component that follows the theme tokens", () => {
    const code = toReact(sample);
    expect(componentName(sample)).toBe("IsoSampleCrate");
    expect(code).toContain("export function IsoSampleCrate(props: React.SVGProps<SVGSVGElement>)");
    expect(code).toContain("var(--iso-paper, var(--background, #ffffff))");
    expect(code).toContain("strokeWidth={1.25}");
  });

  it("hexMix mixes per channel", () => {
    expect(hexMix("#ffffff", "#000000", 0.5)).toBe("#808080");
    expect(hexMix("#fff", "#000", 1)).toBe("#ffffff");
  });
});

describe("tethered lines", () => {
  const apply = (m: number[], [x, y]: [number, number]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

  it("tether moves each end by its own vector and keeps the width across the line", () => {
    const a: [number, number] = [10, 20];
    const b: [number, number] = [110, 70];
    const m = tether(a, b, [0, 0], [6, -12]);
    expect(apply(m, a)[0]).toBeCloseTo(10, 1);
    expect(apply(m, a)[1]).toBeCloseTo(20, 1);
    expect(apply(m, b)[0]).toBeCloseTo(116, 1);
    expect(apply(m, b)[1]).toBeCloseTo(58, 1);
    // A point beside the start (across the line) stays where it is: the stroke keeps its width.
    const n = apply(m, [10 - 0.5, 20 + 1]);
    expect(n[0]).toBeCloseTo(9.5, 1);
    expect(n[1]).toBeCloseTo(21, 1);
  });

  it("the neural network's links follow the node that rises", () => {
    const lay = layout(neuralNetwork);
    const links = lay.elements.filter((e) => e.ends);
    expect(links.length).toBeGreaterThan(10);
    const node = lay.groups.find((g) => g.id === "n11")!;
    expect(node.offset[1]).toBeLessThan(0);
    const svg = toSvg(neuralNetwork, PAL, { active: "n11" });
    const attached = links.filter((e) => e.ends!.groups.includes("n11")).length;
    expect(svg.match(/transform="matrix\(/g)!.length).toBe(attached);
  });
});
