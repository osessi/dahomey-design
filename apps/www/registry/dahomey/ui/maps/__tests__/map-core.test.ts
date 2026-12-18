import { geoCentroid } from "d3-geo";
import { describe, expect, it } from "vitest";
import { mapBj } from "../data/bj";
import { mapWorld } from "../data/world";
import {
  classBreaks,
  classFill,
  classOf,
  clusterPoints,
  createProjection,
  decodeMap,
  fittedProjection,
  greatCircle,
  isVisibleOnGlobe,
  labelPoint,
  naturalAspect,
  radiusScale,
  regionsOf,
} from "../map-core";

describe("projections", () => {
  it("centres the oblique Equal Earth on the map: its centre projects to the origin", () => {
    const p = createProjection("equal-earth", mapBj.rotate).scale(100).translate([0, 0]);
    const [x, y] = p([-mapBj.rotate[0], -mapBj.rotate[1]])!;
    expect(Math.abs(x)).toBeLessThan(1e-6);
    expect(Math.abs(y)).toBeLessThan(1e-6);
  });

  it("keeps Mercator north up: only the longitude is rotated", () => {
    const p = createProjection("mercator", [-2.3, -9.3]);
    expect(p.rotate()[1]).toBe(0);
    expect(p.rotate()[0]).toBeCloseTo(-2.3);
  });

  it("fits every region inside the frame, for each projection", () => {
    for (const kind of ["equal-earth", "mercator", "orthographic"] as const) {
      const h = Math.round(1000 * naturalAspect(mapBj, kind));
      const p = fittedProjection(mapBj, kind, 1000, h, 12);
      for (const r of decodeMap(mapBj).regions) {
        const [x, y] = p(labelPoint(r))!;
        expect(x).toBeGreaterThan(0);
        expect(x).toBeLessThan(1000);
        expect(y).toBeGreaterThan(0);
        expect(y).toBeLessThan(h);
      }
    }
  });

  it("frames the world in Mercator without the poles", () => {
    expect(naturalAspect(mapWorld, "mercator")).toBeLessThan(1);
    expect(naturalAspect(mapWorld, "orthographic")).toBe(1);
  });

  it("knows which side of a globe a point is on", () => {
    const facingBenin: [number, number] = [-2.3, -9.3];
    expect(isVisibleOnGlobe([2.42, 6.37], facingBenin)).toBe(true);
    expect(isVisibleOnGlobe([-150, -10], facingBenin)).toBe(false);
  });

  it("interpolates great circles from end to end", () => {
    const arc = greatCircle([2.42, 6.37], [3.39, 6.45], 8);
    expect(arc).toHaveLength(9);
    expect(arc[0][0]).toBeCloseTo(2.42);
    expect(arc[8][1]).toBeCloseTo(6.45);
  });

  it("anchors a label on land, inside its region", () => {
    const littoral = decodeMap(mapBj).regions.find((r) => r.id === "BJ-LI")!;
    const [lon, lat] = labelPoint(littoral);
    const [clon, clat] = geoCentroid(littoral);
    expect(Math.hypot(lon - clon, lat - clat)).toBeLessThan(0.5);
  });
});

describe("choropleth classes", () => {
  it("splits values into quantile classes that end at the maximum", () => {
    const b = classBreaks([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5);
    expect(b).toHaveLength(5);
    expect(b.at(-1)).toBe(10);
    expect(classOf(1, b)).toBe(0);
    expect(classOf(10, b)).toBe(4);
    expect(classOf(null, b)).toBe(-1);
  });

  it("splits by equal intervals", () => {
    expect(classBreaks([0, 100], 4, "equal")).toEqual([25, 50, 75, 100]);
  });

  it("gives flat fills from light to full, and the land colour without a value", () => {
    expect(classFill(0, 5)).toMatch(/color-mix\(in oklab, .*--primary.* 22%/);
    expect(classFill(4, 5)).toMatch(/ 92%, /);
    expect(classFill(-1, 5)).toContain("--map-land");
    expect(classFill(2, 5)).not.toMatch(/gradient/);
  });
});

describe("points", () => {
  it("clusters points closer than the radius, heaviest first", () => {
    const c = clusterPoints(
      [
        { x: 0, y: 0, item: "a", weight: 1 },
        { x: 5, y: 0, item: "b", weight: 9 },
        { x: 100, y: 0, item: "c" },
      ],
      20,
    );
    expect(c).toHaveLength(2);
    expect(c[0].items).toEqual(["b", "a"]);
    expect(c[1].items).toEqual(["c"]);
  });

  it("scales bubble areas with the value", () => {
    const r = radiusScale(100, 20);
    expect(r(100)).toBe(20);
    expect(r(25)).toBe(10);
    expect(r(0)).toBe(0);
  });

  it("lists regions without decoding their shapes", () => {
    expect(regionsOf(mapBj).map((r) => r.id)).toContain("BJ-LI");
  });
});
