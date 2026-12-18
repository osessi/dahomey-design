import { describe, expect, it } from "vitest";
import { exportName, farthestCorner, linearEndpoints } from "./gradient-export";

describe("gradient export geometry", () => {
  it("runs the linear line like CSS", () => {
    // to right: from the left edge to the right edge, through the middle.
    expect(linearEndpoints(90, 200, 100).map((v) => Math.round(v) + 0)).toEqual([0, 50, 200, 50]);
    // to bottom.
    expect(linearEndpoints(180, 200, 100).map((v) => Math.round(v) + 0)).toEqual([100, 0, 100, 100]);
    // 45deg in a square: corner to corner.
    expect(linearEndpoints(45, 100, 100).map((v) => Math.round(v) + 0)).toEqual([0, 100, 100, 0]);
  });

  it("sizes radial gradients to the farthest corner", () => {
    expect(farthestCorner("circle", 0, 0, 30, 40)).toEqual([50, 50]);
    const [rx, ry] = farthestCorner("ellipse", 50, 25, 100, 50);
    expect(rx / ry).toBeCloseTo(2);
    expect((50 / rx) ** 2 + (25 / ry) ** 2).toBeCloseTo(1);
  });

  it("names files plainly", () => {
    expect(exportName("Aube de Cotonou")).toBe("degrade-aube-de-cotonou");
    expect(exportName("Cœur de braise !")).toBe("degrade-c-ur-de-braise");
    expect(exportName("")).toBe("degrade-dahomey");
  });
});
