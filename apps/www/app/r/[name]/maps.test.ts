import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SITE_URL } from "@/lib/site/install";
import { GET } from "./route";

const present = existsSync(path.join(process.cwd(), "public/maps/data/index.json"));

const get = (name: string, url = `https://design.dahomey.dev/r/${name}`, host?: string) =>
  GET(new Request(url, { headers: host ? { host, "x-forwarded-host": host, "x-forwarded-proto": "http" } : {} }), {
    params: Promise.resolve({ name }),
  });

describe.skipIf(!present)("per-map registry route", () => {
  it("serves a map as a data module that depends on the map core by its public URL", async () => {
    const response = await get("map-bj.json");
    expect(response.status).toBe(200);
    const item = await response.json();
    expect(item.name).toBe("map-bj");
    expect(item.registryDependencies).toEqual([`${SITE_URL}/r/map-core.json`]);
    expect(item.files[0].target).toBe("@components/dahomey/maps/data/bj.ts");
    expect(item.files[0].content).toContain("export const mapBj: MapData");
    expect(item.files[0].content).toContain("Natural Earth v5.1.2, public domain");
    expect(item.meta.regions).toBe(12);
  });

  it("serves the region maps by their names", async () => {
    expect((await get("map-west-africa.json")).status).toBe(200);
    expect((await get("map-world.json")).status).toBe(200);
  });

  it("a forged Host header does not change the output", async () => {
    const honest = await (await get("map-bj.json")).text();
    const forged = await (await get("map-bj.json", "https://evil.example/r/map-bj.json", "evil.example")).text();
    expect(forged).toBe(honest);
    expect(forged).not.toContain("evil.example");
  });

  it("refuses path traversal, odd names and unknown maps with a 404", async () => {
    for (const name of [
      "map-../index.json",
      "map-..%2F..%2Findex.json",
      "map-bj.json/../x",
      "map-BJ.json",
      "map-bj",
      "map-.json",
      "map--bj.json",
      "map-bj-.json",
      "map-b--j.json",
      "map-nope.json",
      "map-bj.json.json",
      "map-bj%00.json",
      "map-../../../../etc/passwd",
      "map-index.json",
      "map-thumbs.json",
      "map-core.json",
      "map-maps/bj.json",
    ]) {
      expect((await get(name)).status, name).toBe(404);
    }
  });
});
