import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SITE_URL } from "@/lib/site/install";
import { GET } from "./route";

const logos = existsSync(path.join(process.cwd(), "public/logos/data/index.json"));
const flags = existsSync(path.join(process.cwd(), "public/flags/data/index.json"));

const get = (name: string, url = `https://design.dahomey.dev/r/${name}`, host?: string) =>
  GET(new Request(url, { headers: host ? { host, "x-forwarded-host": host, "x-forwarded-proto": "http" } : {} }), {
    params: Promise.resolve({ name }),
  });

const TRAVERSAL = (prefix: string) => [
  `${prefix}../index.json`,
  `${prefix}..%2F..%2Findex.json`,
  `${prefix}github.json/../x`,
  `${prefix}GITHUB.json`,
  `${prefix}github`,
  `${prefix}.json`,
  `${prefix}-github.json`,
  `${prefix}github-.json`,
  `${prefix}git--hub.json`,
  `${prefix}nope-nope-nope.json`,
  `${prefix}github.json.json`,
  `${prefix}github%00.json`,
  `${prefix}../../../../etc/passwd`,
];

describe.skipIf(!logos)("per-logo registry route", () => {
  it("serves a logo item from the data on disk", async () => {
    const response = await get("logo-github.json");
    expect(response.status).toBe(200);
    const item = await response.json();
    expect(item.name).toBe("logo-github");
    expect(item.files[0].target).toBe("@components/dahomey/logos/github.tsx");
    expect(item.files[0].content).toContain("export function GithubLogo(");
    expect(item.meta.trademark).toBe(true);
    expect(item.meta.guidelines).toMatch(/^https:\/\//);
    expect(item.meta.sourceUrls[0]).toMatch(/^https:\/\/svgl\.app\/library\//);
  });

  it("a forged Host header does not change the output", async () => {
    const honest = await (await get("logo-github.json")).text();
    const forged = await (await get("logo-github.json", "https://evil.example/r/logo-github.json", "evil.example")).text();
    expect(forged).toBe(honest);
    expect(forged).not.toContain("evil.example");
  });

  it("refuses path traversal and unknown names with a 404", async () => {
    for (const name of TRAVERSAL("logo-")) expect((await get(name)).status, name).toBe(404);
  });
});

describe.skipIf(!flags)("per-flag registry route", () => {
  it("serves a flag item that depends on the Flag component by its public URL", async () => {
    const response = await get("flag-bj.json");
    expect(response.status).toBe(200);
    const item = await response.json();
    expect(item.name).toBe("flag-bj");
    expect(item.registryDependencies).toEqual([`${SITE_URL}/r/flag.json`]);
    expect(item.files[0].target).toBe("@components/dahomey/flags/bj.ts");
    expect(item.files[0].content).toContain('export const flagBj = defineFlag({"id":"bj","name":"Bénin"');
    expect(item.meta).toMatchObject({ alpha2: "BJ", alpha3: "BEN", numeric: "204" });
  });

  it("a forged Host header does not change the output", async () => {
    const honest = await (await get("flag-us-tx.json")).text();
    const forged = await (await get("flag-us-tx.json", "https://evil.example/r/flag-us-tx.json", "evil.example")).text();
    expect(forged).toBe(honest);
    expect(forged).not.toContain("evil.example");
    expect(JSON.parse(honest).files[0].content).toContain("Wikimedia Commons, Public domain");
  });

  it("refuses path traversal and unknown names with a 404", async () => {
    for (const name of TRAVERSAL("flag-")) expect((await get(name)).status, name).toBe(404);
  });
});
