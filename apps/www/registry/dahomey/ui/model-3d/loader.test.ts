import { describe, expect, it, vi } from "vitest";

import { createModelCache, isModelUrl, type LoadedModel } from "./loader";

const model = (name: string) => ({ scene: { name } }) as unknown as LoadedModel;

describe("isModelUrl", () => {
  it("accepts http(s), protocol-relative, absolute and relative .glb paths", () => {
    for (const url of ["https://dahomey.design/3d/gift.glb", "http://localhost:3000/3d/a.glb", "//cdn.example/x.glb", "/3d/gift.glb", "3d/gift.glb", "models/a.glb?v=2"])
      expect(isModelUrl(url), url).toBe(true);
  });

  it("refuses other schemes and empty values", () => {
    for (const url of ["javascript:alert(1)", "data:model/gltf-binary;base64,AA", "", "  ", "file:///etc/passwd"]) expect(isModelUrl(url), url).toBe(false);
  });
});

describe("createModelCache", () => {
  it("loads each URL once, however many views ask", async () => {
    const parse = vi.fn(async (url: string) => model(url));
    const cache = createModelCache(parse);
    const [a, b] = await Promise.all([cache.get("/3d/gift.glb"), cache.get("/3d/gift.glb")]);
    expect(a).toBe(b);
    expect(parse).toHaveBeenCalledOnce();
    expect(cache.peek("/3d/gift.glb")).toBe(a);
    expect(cache.peek("/3d/orb.glb")).toBeUndefined();
  });

  it("forgets a failed load, so the next view tries again", async () => {
    let fail = true;
    const parse = vi.fn(async (url: string) => {
      if (fail) throw new Error("network");
      return model(url);
    });
    const cache = createModelCache(parse);
    await expect(cache.get("/3d/orb.glb")).rejects.toThrow("network");
    expect(cache.has("/3d/orb.glb")).toBe(false);
    fail = false;
    await expect(cache.get("/3d/orb.glb")).resolves.toEqual(model("/3d/orb.glb"));
    expect(parse).toHaveBeenCalledTimes(2);
  });

  it("never parses a URL it refuses", async () => {
    const parse = vi.fn(async (url: string) => model(url));
    await expect(createModelCache(parse).get("javascript:alert(1)")).rejects.toThrow("Not a model URL");
    expect(parse).not.toHaveBeenCalled();
  });

  it("clears", async () => {
    const cache = createModelCache(async (url) => model(url));
    await cache.get("/3d/a.glb");
    cache.clear();
    expect(cache.has("/3d/a.glb")).toBe(false);
  });
});
