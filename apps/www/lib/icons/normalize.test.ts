import { describe, expect, it } from "vitest";
import {
  NODE_BODY,
  NODE_EVENODD,
  NODE_FILL,
  NODE_SECONDARY,
  NODE_STROKE,
  UnsupportedSvg,
  bbox,
  encodeNodes,
  isClosed,
  normalizeBody,
  parsePath,
  serializePath,
  shapeToPath,
  splitSubpaths,
} from "../../../../scripts/icons/svg.mjs";
import { anyWordCategory, isBrand, leadingCategory } from "../../../../scripts/icons/taxonomy.mjs";

const stroked = (inner: string) =>
  `<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">${inner}</g>`;

describe("path parsing", () => {
  it("turns relative commands into absolute ones", () => {
    expect(serializePath(parsePath("m2 3l4 0h2v-1z"))).toBe("M2 3L6 3H8V2Z");
  });

  it("reads compact arc flags and implicit linetos", () => {
    const segs = parsePath("M1 1a1 1 0 011 1 2 2 0 0 0 2 2M5 5 6 6");
    expect(segs.map((s: { c: string }) => s.c).join("")).toBe("MAAML");
    expect(segs[1].a).toEqual([1, 1, 0, 0, 1, 2, 2]);
    expect(segs[2].a).toEqual([2, 2, 0, 0, 0, 4, 4]);
  });

  it("rejects broken data", () => {
    expect(() => parsePath("10 10")).toThrow(UnsupportedSvg);
  });

  it("splits subpaths and tells closed ones", () => {
    const subs = splitSubpaths(parsePath("M2 2H10V10H2ZM12 12L20 20"));
    expect(subs).toHaveLength(2);
    expect(isClosed(subs[0])).toBe(true);
    expect(isClosed(subs[1])).toBe(false);
  });

  it("measures arcs, not only their endpoints", () => {
    const box = bbox(parsePath(shapeToPath("circle", { cx: "12", cy: "12", r: "10" })));
    expect(box.x).toBeCloseTo(2, 1);
    expect(box.h).toBeCloseTo(20, 1);
  });
});

describe("shapes", () => {
  it("converts every basic shape to a path", () => {
    expect(shapeToPath("line", { x1: "1", y1: "2", x2: "3", y2: "4" })).toBe("M1 2L3 4");
    expect(shapeToPath("polygon", { points: "1,1 5,1 3,4" })).toBe("M1 1L5 1L3 4Z");
    expect(shapeToPath("rect", { x: "2", y: "2", width: "4", height: "4" })).toBe("M2 2H6V6H2Z");
    expect(shapeToPath("rect", { x: "2", y: "2", width: "4", height: "4", rx: "1" })).toContain("A1 1 0 0 1");
  });
});

describe("normalizeBody", () => {
  it("keeps a 24 grid icon as is and drops the native stroke width", () => {
    const { nodes, stroked: isStroked } = normalizeBody(stroked('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'));
    expect(isStroked).toBe(true);
    expect(nodes.map((n: { d: string }) => n.d)).toEqual(["M5 12H19", "M12 5L19 12L12 19"]);
    expect(nodes.every((n: { flags: number }) => n.flags === NODE_STROKE)).toBe(true);
  });

  it("scales a 256 grid icon (Phosphor) down to 24", () => {
    const { nodes, stroked: isStroked } = normalizeBody('<path fill="currentColor" d="M0 0H256V256Z"/>', 256, 256);
    expect(isStroked).toBe(false);
    expect(nodes[0]).toEqual({ d: "M0 0H24V24Z", flags: NODE_FILL });
  });

  it("centres a narrow icon on the square grid", () => {
    const { nodes } = normalizeBody('<path d="M0 0H12V24H0Z"/>', 12, 24);
    expect(nodes[0].d).toBe("M6 0H18V24H6Z");
  });

  it("flags the outer closed shapes as bodies, not what they contain", () => {
    const { nodes } = normalizeBody(stroked('<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><circle cx="12" cy="12" r="4"/>'));
    expect(nodes[0].flags).toBe(NODE_STROKE | NODE_BODY);
    expect(nodes[1].flags).toBe(NODE_STROKE);
    expect(nodes[2].flags).toBe(NODE_STROKE);
  });

  it("marks faint layers as secondary and even-odd fills", () => {
    const { nodes } = normalizeBody(
      '<path fill="currentColor" opacity=".2" d="M0 0h4v4z"/><path fill="currentColor" fill-rule="evenodd" d="M0 0h8v8z"/>',
    );
    expect(nodes[0].flags).toBe(NODE_FILL | NODE_SECONDARY);
    expect(nodes[1].flags).toBe(NODE_FILL | NODE_EVENODD);
  });

  it("refuses transforms, masks and references", () => {
    expect(() => normalizeBody('<g transform="scale(2)"><path d="M0 0h1"/></g>')).toThrow(UnsupportedSvg);
    expect(() => normalizeBody('<use href="#a"/>')).toThrow(UnsupportedSvg);
  });

  it("encodes default flags as bare strings", () => {
    expect(encodeNodes([{ d: "M0 0", flags: NODE_STROKE }, { d: "M1 1", flags: NODE_FILL }], NODE_STROKE)).toEqual([
      "M0 0",
      ["M1 1", NODE_FILL],
    ]);
  });
});

describe("taxonomy", () => {
  it("files an icon by the leading word of its name, past container words", () => {
    expect(leadingCategory("arrow-up-right")).toBe("fleches");
    expect(leadingCategory("circle-check")).toBe("interface");
    expect(leadingCategory("file-text")).toBe("fichiers");
    expect(leadingCategory("square-pen")).toBe("texte");
    expect(anyWordCategory("big-lock")).toBe("securite");
  });

  it("leaves brand logos out", () => {
    expect(isBrand("brand-github")).toBe(true);
    expect(isBrand("github")).toBe(true);
    expect(isBrand("apple")).toBe(false);
    for (const name of ["claude", "chat-gpt", "java-script", "html-5", "css-3", "apple-vision-pro", "windows-new", "ko-fi", "w-3-schools", "medium-square", "polar-sh"]) {
      expect(isBrand(name), name).toBe(true);
    }
    expect(isBrand("x", "iconoir")).toBe(true);
    for (const name of ["x", "pocket-knife", "signal-medium", "four-square", "zodiac-gemini", "chart-polar", "ai-sketch", "share-ios"]) {
      expect(isBrand(name, "lucide"), name).toBe(false);
    }
  });
});
