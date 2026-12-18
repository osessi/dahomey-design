import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildIconTree, renderIconSvg, type IconData } from "@/lib/icon-engine";
import { expandIndex, type IconIndexFile, type IconSearchFile } from "./types";
import { createIconSearch } from "./search";

// The generated data (pnpm test runs scripts/icons/build.mjs first).
const dir = path.join(__dirname, "../../public/icons/data");
const present = existsSync(path.join(dir, "index.json"));
const read = <T,>(file: string) => JSON.parse(readFileSync(path.join(dir, file), "utf8")) as T;

describe.skipIf(!present)("generated icon data", () => {
  const index = present ? expandIndex(read<IconIndexFile>("index.json")) : null!;
  const keywords = present ? read<IconSearchFile>("search.json") : null!;

  it("holds thousands of icons from several permissive sets", () => {
    expect(index.total).toBeGreaterThan(5000);
    expect(index.list).toHaveLength(index.total);
    expect(index.sets.length).toBeGreaterThanOrEqual(6);
    for (const set of index.sets) {
      expect(["MIT", "ISC", "Apache-2.0", "CC0-1.0", "Unlicense"]).toContain(set.license);
      expect(existsSync(path.join(__dirname, "../../public", set.licenseUrl))).toBe(true);
    }
  });

  it("category counts match the icons, and add up to the total", () => {
    const counts = index.categories.map((_, c) => index.cat.filter((x) => x === c).length);
    expect(index.categories.map((c) => c.count)).toEqual(counts);
    expect(counts.reduce((a, b) => a + b, 0)).toBe(index.total);
    expect(index.categories.every((c) => c.count > 0)).toBe(true);
  });

  it("leaves brand logos out of every set", () => {
    const brands = [
      ...["claude", "chat-gpt", "copilot", "deepseek", "grok", "grok-02", "mistral", "perplexity-ai", "kimi-ai", "qwen"],
      ...["meta", "bing", "apple-music", "apple-intelligence", "apple-vision-pro", "windows-new", "windows-old"],
      ...["coinbase", "klarna", "wise", "usdt", "quora", "replit", "roblox", "shadcn", "shadcn-square", "tinder"],
      ...["tinder-square", "viber", "ko-fi", "flickr", "deviantart", "gitbook", "medium", "medium-square", "yelp"],
      ...["threads", "threads-rectangle", "threads-ellipse", "java", "java-script", "css-3", "html-5", "sketch"],
      ...["visual-studio-code", "master-card", "play-store", "wikipedia", "nike", "super-mario", "hugeicons"],
    ].map((n) => `hugeicons-${n}`);
    brands.push(
      ...["x", "threads", "windows", "apple-mac", "apple-swift", "apple-shortcuts", "apple-wallet", "facetime", "linux"].map((n) => `iconoir-${n}`),
      ...["unity", "peerlist", "medium", "yelp", "pocket", "facebook", "instagram", "discord", "iconoir"].map((n) => `iconoir-${n}`),
      "mynaui-threads", "mynaui-myna", "phosphor-article-ny-times", "phosphor-github-logo", "lucide-github", "tabler-brand-github",
    );
    const ids = new Set(index.ids);
    expect(brands.filter((id) => ids.has(id))).toEqual([]);
    // Generic icons whose words also name brands stay.
    for (const id of ["lucide-x", "lucide-pocket-knife", "lucide-signal-medium", "iconoir-thumbs-up", "iconoir-hashtag", "lucide-apple"]) {
      expect(ids.has(id), id).toBe(true);
    }
  });

  it("set counts add up to the total, ids are unique", () => {
    expect(index.sets.reduce((a, s) => a + s.count, 0)).toBe(index.total);
    expect(new Set(index.ids).size).toBe(index.total);
  });

  it("icons are ordered by category, chunks are contiguous", () => {
    for (let i = 1; i < index.total; i++) {
      expect(index.cat[i]).toBeGreaterThanOrEqual(index.cat[i - 1]);
      expect(index.chunk[i]).toBeGreaterThanOrEqual(index.chunk[i - 1]);
    }
    const lastChunk = read<IconData[]>(`chunks/${index.chunks - 1}.json`);
    expect(index.chunkStart[index.chunks - 1] + lastChunk.length).toBe(index.total);
  });

  it("every icon of a chunk renders in every style", () => {
    const chunk = read<IconData[]>("chunks/0.json");
    for (const data of chunk.slice(0, 80)) {
      for (const variant of ["outline", "filled", "duotone"] as const) {
        expect(renderIconSvg(data, { variant, line: "dashed" })).toContain("<path");
      }
      expect(buildIconTree(data).attrs.viewBox).toBe("0 0 24 24");
    }
  });

  it("finds icons in French and English on the real keywords", () => {
    const search = createIconSearch(index, keywords);
    const ids = (q: string) => (search.search(q) ?? []).map((i) => index.ids[i]);
    expect(ids("maison").slice(0, 40)).toContain("lucide-house");
    expect(ids("house")).toContain("lucide-house");
    expect(ids("flèche droite")).toContain("lucide-arrow-right");
    expect(ids("fleche droite")).toEqual(ids("flèche droite"));
    expect(ids("calendrier").length).toBeGreaterThan(20);
    expect(ids("calendrier")[0]).toMatch(/-calendar$/);
    expect(ids("flèche")[0]).toMatch(/-arrow/);
  });
});
