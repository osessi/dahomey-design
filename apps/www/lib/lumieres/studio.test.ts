import { describe, expect, it } from "vitest";
import { MAX_EXPORT_SIDE, STUDIO_ASPECTS, aspectRatio, customSize, exportName, exportSizes, pickVideoType, videoSize } from "./studio";

describe("light studio helpers", () => {
  it("offers export sizes that keep each frame's ratio", () => {
    expect(exportSizes("16:9")[1]).toEqual({ width: 1920, height: 1080 });
    expect(exportSizes("9:16")[1]).toEqual({ width: 1080, height: 1920 });
    expect(exportSizes("1:1").map((s) => s.width)).toEqual([1080, 2048, 4096]);
    for (const a of STUDIO_ASPECTS) for (const s of exportSizes(a)) expect(Math.abs(s.width / s.height - aspectRatio(a))).toBeLessThan(0.01);
  });

  it("clamps a custom width and derives the height", () => {
    expect(customSize("16:9", 1000)).toEqual({ width: 1000, height: 563 });
    expect(customSize("16:9", 99999).width).toBe(MAX_EXPORT_SIDE);
    expect(customSize("9:16", 99999).height).toBeLessThanOrEqual(MAX_EXPORT_SIDE);
    expect(customSize("1:1", 3).width).toBe(64);
    expect(customSize("1:1", NaN).width).toBe(1920);
  });

  it("gives even video sizes", () => {
    expect(videoSize("16:9", 1080)).toEqual({ width: 1920, height: 1080 });
    const v = videoSize("21:9", 720);
    expect(v.width % 2).toBe(0);
  });

  it("names files plainly", () => {
    expect(exportName("Nuit d'Abomey", { width: 1920, height: 1080 }, "png")).toBe("lumiere-nuit-d-abomey-1920x1080.png");
    expect(exportName("", null, "json")).toBe("lumiere-lumiere.json");
  });

  it("picks the best WebM type available, or none", () => {
    expect(pickVideoType((t) => t === "video/webm;codecs=vp8")).toBe("video/webm;codecs=vp8");
    expect(pickVideoType(() => false)).toBeNull();
  });
});
