import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SITE_URL } from "@/lib/site/install";
import { GET } from "./route";

const present = existsSync(path.join(process.cwd(), "public/icons/data/index.json"));

const get = (name: string, url = `https://design.dahomey.dev/r/${name}`, host?: string) =>
  GET(new Request(url, { headers: host ? { host, "x-forwarded-host": host } : {} }), {
    params: Promise.resolve({ name }),
  });

describe.skipIf(!present)("per-icon registry route", () => {
  it("serves an icon item from the data on disk", async () => {
    const response = await get("icon-lucide-arrow-right.json");
    expect(response.status).toBe(200);
    const item = await response.json();
    expect(item.name).toBe("icon-lucide-arrow-right");
    expect(item.registryDependencies).toEqual([`${SITE_URL}/r/icon.json`]);
  });

  it("a forged Host header does not change the output", async () => {
    const honest = await (await get("icon-lucide-arrow-right.json")).text();
    const forged = await (
      await get("icon-lucide-arrow-right.json", "https://evil.example/r/icon-lucide-arrow-right.json", "evil.example")
    ).text();
    expect(forged).toBe(honest);
    expect(forged).not.toContain("evil.example");
  });

  it("refuses path traversal and unknown names with a 404", async () => {
    for (const name of [
      "../index.json",
      "icon-lucide-../../index.json",
      "icon-lucide-..%2F..%2Findex.json",
      "icon-lucide-arrow-right.json/../x",
      "icon-lucide-ARROW.json",
      "icon-lucide-nope-nope.json",
      "index.json",
      "icon-.json",
    ]) {
      expect((await get(name)).status, name).toBe(404);
    }
  });
});
