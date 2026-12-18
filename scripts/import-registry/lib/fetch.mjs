// Read-only fetches of a source registry, cached on disk so a re-run is fast,
// offline-capable and gives the same result. `--refresh` ignores the cache.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const UA = "dahomey-registry-importer";

export function createFetcher(cacheDir, { refresh = false, offline = false, concurrency = 8 } = {}) {
  mkdirSync(cacheDir, { recursive: true });
  const file = (url) => join(cacheDir, `${url.replace(/^https?:\/\//, "").replace(/[^a-zA-Z0-9._-]+/g, "_")}.json`);

  async function getJson(url) {
    const path = file(url);
    if (!refresh && existsSync(path)) return JSON.parse(readFileSync(path, "utf8"));
    if (offline) throw new Error(`offline and not cached: ${url}`);
    for (let attempt = 1; ; attempt++) {
      try {
        const res = await fetch(url, { headers: { "user-agent": UA, accept: "application/json" } });
        if (res.status === 404) return null;
        if (!res.ok) throw new Error(`${res.status} ${url}`);
        const json = await res.json();
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, JSON.stringify(json));
        return json;
      } catch (error) {
        if (attempt >= 4) throw error;
        await new Promise((r) => setTimeout(r, 500 * attempt));
      }
    }
  }

  /** Fetches many URLs, a few at a time. */
  async function getAll(urls) {
    const out = new Array(urls.length);
    let next = 0;
    await Promise.all(
      Array.from({ length: concurrency }, async () => {
        while (next < urls.length) {
          const i = next++;
          out[i] = await getJson(urls[i]);
        }
      }),
    );
    return out;
  }

  return { getJson, getAll };
}

/** A text file (a stylesheet the registry does not serve, for example), cached like the JSON. */
export async function fetchText(url, cacheDir, { refresh = false } = {}) {
  mkdirSync(cacheDir, { recursive: true });
  const path = join(cacheDir, url.replace(/^https?:\/\//, "").replace(/[^a-zA-Z0-9._-]+/g, "_"));
  if (!refresh && existsSync(path)) return readFileSync(path, "utf8");
  const res = await fetch(url, { headers: { "user-agent": UA } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const text = await res.text();
  writeFileSync(path, text);
  return text;
}
