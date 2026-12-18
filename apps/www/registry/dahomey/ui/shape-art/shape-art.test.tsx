// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ShapeArt, shapeArtCode, shapeArtModel, shapeArtSvg, shapeColor } from "./shape-art";
import { CONTOUR_POINTS, SHAPE_NAMES, SHAPES } from "./shapes";

const PAINT = { face: "#c4521a", shadow: "#5a2a12", echo: "#f5f6f0" };

describe("shape-art silhouettes", () => {
  it("draws every silhouette as 96 cubic segments, so any two can morph", () => {
    expect(SHAPE_NAMES.length).toBeGreaterThanOrEqual(28);
    for (const name of SHAPE_NAMES) {
      const { path, points } = SHAPES[name];
      expect(points, name).toHaveLength(CONTOUR_POINTS);
      expect(path.match(/C/g), name).toHaveLength(CONTOUR_POINTS);
      expect(path, name).not.toMatch(/NaN|Infinity/);
    }
  });

  it("fits every silhouette in the 100 box, centred", () => {
    for (const name of SHAPE_NAMES) {
      const xs = SHAPES[name].points.map((p) => p[0]);
      const ys = SHAPES[name].points.map((p) => p[1]);
      expect(Math.min(...xs, ...ys), name).toBeGreaterThanOrEqual(5.9);
      expect(Math.max(...xs, ...ys), name).toBeLessThanOrEqual(94.1);
      expect(Math.abs((Math.min(...xs) + Math.max(...xs)) / 2 - 50), name).toBeLessThan(0.01);
    }
  });

  it("has Dahomey and Fa silhouettes of its own", () => {
    expect(SHAPE_NAMES.filter((n) => SHAPES[n].family === "dahomey")).toEqual(expect.arrayContaining(["rosette", "fa-mark", "fa-double", "fa-tray"]));
  });
});

describe("shape-art model", () => {
  it("falls back on unknown input instead of throwing", () => {
    // @ts-expect-error -- an unknown silhouette, as a caller might pass one
    const m = shapeArtModel({ shape: "nope", rotation: Number.NaN, breatheTo: "nope" });
    expect(m.shape).toBe("daisy");
    expect(m.rotation).toBe(0);
    expect(m.breatheTo).toBeUndefined();
  });

  it("maps theme names to variables and refuses unsafe colours", () => {
    expect(shapeColor("brand-2")).toBe("var(--brand-2)");
    expect(shapeColor("#3d9a8b")).toBe("#3d9a8b");
    expect(shapeColor('red" onload="x')).toBe("var(--primary)");
    expect(shapeColor("url(javascript:1)")).toBe("var(--primary)");
  });

  it("stacks shadow, rear outline and face, back to front, and drops the layers turned off", () => {
    expect(shapeArtModel().layers.map((l) => l.key)).toEqual(["shadow", "echo", "face"]);
    expect(shapeArtModel({ shadow: false, echo: false }).layers.map((l) => l.key)).toEqual(["face"]);
  });
});

describe("shape-art exports", () => {
  it("writes a standalone SVG with resolved colours and an escaped label", () => {
    const svg = shapeArtSvg({ shape: "rosette", label: 'A <b>"x"' }, PAINT);
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(svg).toContain('fill="#c4521a"');
    expect(svg).not.toContain("var(--");
    expect(svg).toContain("A &lt;b&gt;&quot;x&quot;");
  });

  it("writes React usage with only the props that differ from the defaults", () => {
    const code = shapeArtCode({ shape: "fa-tray", color: "brand-3", motion: "breathe", breatheTo: "rosette", duration: 10 });
    expect(code).toContain('shape="fa-tray"');
    expect(code).toContain('color="brand-3"');
    expect(code).toContain('breatheTo="rosette"');
    expect(code).not.toContain("shadowAngle");
  });
});

describe("<ShapeArt>", () => {
  it("renders the layers with theme paint and is decorative without a label", () => {
    const { container } = render(<ShapeArt shape="clover" color="brand-2" />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector('[data-layer="face"] path')!.getAttribute("fill")).toBe("var(--brand-2)");
    expect(container.querySelector('[data-layer="shadow"] path')!.getAttribute("fill")).toContain("color-mix");
  });

  it("is an image when labelled", () => {
    const { getByRole } = render(<ShapeArt shape="heart" label="Cœur" />);
    expect(getByRole("img", { name: "Cœur" })).toBeTruthy();
  });
});
