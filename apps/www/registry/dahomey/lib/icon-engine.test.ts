import { describe, expect, it } from "vitest";
import {
  DEFAULT_ICON_STYLE,
  NODE_BODY,
  NODE_FILL,
  NODE_SECONDARY,
  NODE_STROKE,
  buildIconTree,
  iconCapabilities,
  iconColorValue,
  renderIconSvg,
  resolveIconStyle,
  sharpenCorners,
  type IconData,
} from "./icon-engine";

// A circle (outer body) with a dash inside, like "circle-minus".
const CIRCLE_MINUS: IconData = {
  b: [["M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12Z", NODE_STROKE | NODE_BODY], "M8 12H16"],
};
// Open lines only, like "arrow-right".
const ARROW: IconData = { b: ["M5 12H19", "M12 5L19 12L12 19"] };
// A filled set (Phosphor) with its own weights, fill and duotone.
const PHOSPHOR: IconData = {
  k: "f",
  b: ["M1 1H23V23Z"],
  w: [["M2 2H22V22Z"], ["M0 0H24V24Z"]],
  f: ["M3 3H21V21Z"],
  d: [["M4 4H20V20Z", NODE_FILL | NODE_SECONDARY], "M1 1H23V23Z"],
};

const svg = (data: IconData, style = {}) => renderIconSvg(data, style, { id: "t" });

describe("icon engine", () => {
  it("outline: stroked paths on a 24 grid, round corners, currentColor", () => {
    const out = svg(ARROW);
    expect(out).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"/);
    expect(out).toContain('stroke-width="2"');
    expect(out).toContain('stroke-linecap="round"');
    expect(out).toContain('stroke-linejoin="round"');
    expect(out).toContain('<path d="M5 12H19" stroke="currentColor"/>');
    expect(out).toContain('aria-hidden="true"');
  });

  it("weight sets the stroke width, clamped to 1–2.5", () => {
    expect(svg(ARROW, { weight: 1.5 })).toContain('stroke-width="1.5"');
    expect(svg(ARROW, { weight: 9 })).toContain('stroke-width="2.5"');
    expect(svg(ARROW, { weight: 0 })).toContain('stroke-width="1"');
  });

  it("sharp corners: square caps and mitred joins", () => {
    const out = svg(ARROW, { corners: "sharp" });
    expect(out).toContain('stroke-linecap="square"');
    expect(out).toContain('stroke-linejoin="miter"');
  });

  it("dashed and dotted lines scale with the weight", () => {
    expect(svg(ARROW, { line: "dashed", weight: 2 })).toContain('stroke-dasharray="4 3.5"');
    expect(svg(ARROW, { line: "dotted", weight: 2 })).toContain('stroke-dasharray="0 4"');
    expect(svg(ARROW)).not.toContain("stroke-dasharray");
  });

  it("size sets width and height, not the grid", () => {
    const out = svg(ARROW, { size: 48 });
    expect(out).toContain('width="48" height="48" viewBox="0 0 24 24"');
  });

  it("colour: a theme token with its fallback, or a hex colour", () => {
    expect(svg(ARROW, { color: "primary" })).toContain('style="color:var(--primary, #c4521a)"');
    expect(renderIconSvg(ARROW, { color: "brand-3" }, { colors: { brand3: "#123456" } })).toContain("var(--brand-3, #123456)");
    expect(svg(ARROW, { color: "#AABBCC" })).toContain('style="color:#aabbcc"');
    expect(iconColorValue("not a colour")).toBe("currentColor");
  });

  it("gradient: a primary → brand-2 gradient paints every stroke", () => {
    const out = svg(ARROW, { gradient: true });
    expect(out).toContain('<linearGradient id="t-g"');
    expect(out).toContain("stop-color:var(--primary, #c4521a)");
    expect(out).toContain("stop-color:var(--brand-2, #6f60e6)");
    expect(out).toContain('stroke="url(#t-g)"');
  });

  it("filled (synthetic): bodies filled, inner details cut out with a mask", () => {
    const out = svg(CIRCLE_MINUS, { variant: "filled" });
    expect(out).toContain('<mask id="t-k"');
    expect(out).toContain('<path d="M8 12H16" fill="none" stroke="#000"/>');
    expect(out).toMatch(/<g mask="url\(#t-k\)"><path d="M2 12A10[^"]*" stroke="currentColor" fill="currentColor"\/>/);
  });

  it("filled without a closed shape stays an outline", () => {
    expect(svg(ARROW, { variant: "filled" })).toBe(svg(ARROW));
  });

  it("duotone (synthetic): a tinted brand-2 fill under the bodies", () => {
    const out = svg(CIRCLE_MINUS, { variant: "duotone" });
    expect(out).toContain('<g style="color:var(--brand-2, #6f60e6)" opacity="0.32"><path d="M2 12A10');
    expect(out).toContain('fill="currentColor"');
  });

  it("duotone of open lines: the lines after the first go to the second colour", () => {
    const out = svg(ARROW, { variant: "duotone" });
    expect(out).toContain('<g style="color:var(--brand-2, #6f60e6)" opacity="0.55"><path d="M12 5L19 12L12 19"');
  });

  it("uses a set's own filled and duotone drawings", () => {
    expect(svg(PHOSPHOR, { variant: "filled" })).toContain('<path d="M3 3H21V21Z" fill="currentColor"/>');
    const duo = svg(PHOSPHOR, { variant: "duotone" });
    expect(duo).toContain('opacity="0.32"><path d="M4 4H20V20Z" fill="currentColor"/>');
    expect(duo).toContain('<path d="M1 1H23V23Z" fill="currentColor"/>');
  });

  it("maps the weight to a filled set's own weights", () => {
    expect(svg(PHOSPHOR, { weight: 1 })).toContain("M2 2H22V22Z");
    expect(svg(PHOSPHOR, { weight: 1.5 })).toContain("M1 1H23V23Z");
    expect(svg(PHOSPHOR, { weight: 2 })).toContain("M0 0H24V24Z");
    expect(iconCapabilities(PHOSPHOR)).toMatchObject({ weight: true, corners: false, line: false, nativeFill: true });
  });

  it("a title makes the icon an image with a name", () => {
    const tree = buildIconTree(ARROW, {}, { title: "Suivant" });
    expect(tree.attrs.role).toBe("img");
    expect(tree.attrs["aria-label"]).toBe("Suivant");
    expect(tree.children?.[0]).toEqual({ tag: "title", attrs: {}, text: "Suivant" });
  });

  it("every style combination renders", () => {
    for (const variant of ["outline", "filled", "duotone"] as const)
      for (const line of ["solid", "dashed", "dotted"] as const)
        for (const corners of ["round", "sharp"] as const)
          for (const data of [ARROW, CIRCLE_MINUS, PHOSPHOR])
            expect(svg(data, { variant, line, corners, gradient: true })).toMatch(/^<svg .*<\/svg>$/);
    expect(resolveIconStyle()).toEqual(DEFAULT_ICON_STYLE);
  });
});

describe("duotone colours", () => {
  it("the fill layer takes secondaryColor (brand-2 by default), the strokes take color", () => {
    expect(svg(CIRCLE_MINUS, { variant: "duotone" })).toContain('<g style="color:var(--brand-2, #6f60e6)" opacity="0.32">');
    const out = svg(CIRCLE_MINUS, { variant: "duotone", color: "brand-3", secondaryColor: "primary" });
    expect(out).toContain('<g style="color:var(--primary, #c4521a)" opacity="0.32">');
    expect(out).toMatch(/<svg [^>]*style="color:var\(--brand-3, #3d9a8b\)"/);
  });

  it("accepts a theme token, foreground or a hex colour for the fill, and falls back on anything else", () => {
    expect(svg(CIRCLE_MINUS, { variant: "duotone", secondaryColor: "#12AB34" })).toContain('style="color:#12ab34" opacity="0.32"');
    expect(svg(CIRCLE_MINUS, { variant: "duotone", secondaryColor: "foreground" })).toContain("color:var(--foreground, #171714)");
    expect(resolveIconStyle({ secondaryColor: "red" }).secondaryColor).toBe("brand-2");
    expect(resolveIconStyle({ secondaryColor: "url(x)" }).secondaryColor).toBe("brand-2");
  });

  it("reaches a set's own duotone drawing and the open-lines duotone", () => {
    expect(svg(PHOSPHOR, { variant: "duotone", secondaryColor: "brand-3" })).toContain("color:var(--brand-3, #3d9a8b)");
    expect(svg(ARROW, { variant: "duotone", secondaryColor: "#000000" })).toContain('<g style="color:#000000" opacity="0.55">');
  });

  it("uses the given fallback colours", () => {
    const out = renderIconSvg(CIRCLE_MINUS, { variant: "duotone", secondaryColor: "brand-3" }, { colors: { brand3: "#abcdef" } });
    expect(out).toContain("var(--brand-3, #abcdef)");
  });
});

describe("sharp corners", () => {
  const RECT = "M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z";

  it("turns the rounded corners between two lines into square corners", () => {
    expect(sharpenCorners(RECT)).toBe("M5 3H19L21 3L21 5V19L21 21L19 21H5L3 21L3 19V5L3 3L5 3Z");
  });

  it("also squares Bézier corners, and a path's first corner after its closing line", () => {
    expect(sharpenCorners("M3 10C3 9 4 8 5 8H19V20H3Z")).toBe("M3 10L3 8L5 8H19V20H3Z");
  });

  it("keeps the curves of the drawing: circles, large arcs, curves beside other curves", () => {
    const circle = "M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12Z";
    expect(sharpenCorners(circle)).toBe(circle);
    const big = "M2 2H12A10 10 0 0 1 22 12V22";
    expect(sharpenCorners(big)).toBe(big);
    const wave = "M2 12C4 8 6 8 8 12C10 16 12 16 14 12";
    expect(sharpenCorners(wave)).toBe(wave);
    expect(sharpenCorners("m5 3h14a2 2 0 0 1 2 2")).toBe("m5 3h14a2 2 0 0 1 2 2");
  });

  it("applies to stroked drawings with the sharp corners style only", () => {
    const data: IconData = { b: [RECT] };
    expect(svg(data)).toContain("A2 2 0 0 1 21 5");
    expect(svg(data, { corners: "sharp" })).toContain("H19L21 3L21 5V19");
    expect(svg(data, { corners: "sharp", variant: "filled" })).not.toContain("A2 2");
    const paths = (out: string) => out.slice(out.indexOf("<path"));
    expect(paths(svg(PHOSPHOR, { corners: "sharp" }))).toBe(paths(svg(PHOSPHOR)));
  });
});
