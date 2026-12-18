/**
 * The site on Cloudflare Workers (free plan): every page is prerendered at build time and this worker
 * only routes requests to the stored bytes. It mirrors what `next start` does for a static site:
 * the language routing of proxy.ts (next-intl, "as-needed" prefix), the redirects of next.config,
 * HTML, RSC payloads and per-segment prefetches of the App Router, the registry under /r and the real
 * 404 page. Files of public/ and _next/static are Workers static assets, served before this worker runs.
 *
 * Storage (R2, written by cloudflare/pack.mjs and cloudflare/upload.mjs): the files of a build are
 * gzipped and concatenated into a few large content-addressed "packs" (pk/<hash>). The index of a
 * build (idx/<build>/head.json + idx/<build>/shards) maps each file to its pack, offset and length,
 * split into shards by a hash of the key so that one request reads one small shard. A deployment
 * switches build by changing the BUILD variable: the previous build stays readable until removed.
 */
import { GET as themeRoute } from "../app/r/theme/route";

type R2Range = { offset: number; length: number };
type R2ObjectBody = { arrayBuffer(): Promise<ArrayBuffer>; text(): Promise<string> };
type R2Bucket = { get(key: string, options?: { range?: R2Range }): Promise<R2ObjectBody | null> };
type Ctx = { waitUntil(promise: Promise<unknown>): void };

export type Env = {
  PAGES: R2Bucket;
  /** Id of the build to serve (set by cloudflare/deploy.mjs). */
  BUILD: string;
  /** The build served before, still read for old _next/static chunks of open tabs. */
  PREV_BUILD?: string;
};

/** One stored file: pack, byte offset, byte length, type, gzipped. */
type Entry = [pack: number, offset: number, length: number, type: number, gzip: 0 | 1];
type Shard = { p: string[]; t: string[]; e: Record<string, Entry> };
type Redirect = { re: string; to: string; status: number };
type Head = { locales: string[]; defaultLocale: string; redirects: Redirect[]; shards: [number, number][] };
type Found = { bytes: ArrayBuffer; type: string; gzip: boolean; etag: string };

const RSC_VARY = "rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch";
const REVALIDATE = "public, max-age=0, must-revalidate";
const NO_STORE = "private, no-cache, no-store, max-age=0, must-revalidate";
const IMMUTABLE = "public, max-age=31536000, immutable";

/** The paths proxy.ts runs on: everything but API routes, the registry, Next internals and files. */
const LOCALIZED = /^\/(?!api|r\/|_next|_vercel|.*\..*).*/;

// Per isolate: the parsed index of the builds seen (a few KB per shard).
const heads = new Map<string, Promise<Head | null>>();
const shards = new Map<string, Promise<Shard | null>>();
const compiled = new Map<string, RegExp>();

/** Memoizes a read; a failed or empty one is retried on the next request. */
function memo<T>(map: Map<string, Promise<T | null>>, id: string, load: () => Promise<T | null>): Promise<T | null> {
  let value = map.get(id);
  if (!value) {
    value = load();
    map.set(id, value);
    value.then(
      (v) => v ?? map.delete(id),
      () => map.delete(id),
    );
  }
  return value;
}

const readHead = (env: Env, build: string) =>
  memo(heads, build, async () => {
    const object = await env.PAGES.get(`idx/${build}/head.json`);
    return object ? (JSON.parse(await object.text()) as Head) : null;
  });

/** FNV-1a: the shard of a key (the same function as cloudflare/pack.mjs). */
function hash(key: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

async function lookup(env: Env, build: string, key: string): Promise<{ entry: Entry; shard: Shard } | null> {
  const head = await readHead(env, build);
  if (!head) return null;
  const n = hash(key) % head.shards.length;
  const shard = await memo(shards, `${build}:${n}`, async () => {
    const [offset, length] = head.shards[n];
    const object = await env.PAGES.get(`idx/${build}/shards`, { range: { offset, length } });
    return object ? (JSON.parse(await object.text()) as Shard) : null;
  });
  const entry = shard?.e[key];
  return entry && shard ? { entry, shard } : null;
}

/** The bytes of a stored file, from this data centre's cache or from R2. */
async function read(env: Env, ctx: Ctx, origin: string, build: string, key: string): Promise<Found | null> {
  const cache = (caches as unknown as { default: Cache }).default;
  const cacheKey = new Request(`${origin}/__store/${build}/${encodeURIComponent(key)}`);
  const hit = await cache.match(cacheKey);
  if (hit) {
    const meta = JSON.parse(hit.headers.get("x-store") ?? "{}") as Omit<Found, "bytes">;
    return { ...meta, bytes: await hit.arrayBuffer() };
  }
  const found = await lookup(env, build, key);
  if (!found) return null;
  const [pack, offset, length, type, gzip] = found.entry;
  const packName = found.shard.p[pack];
  const object = await env.PAGES.get(`pk/${packName}`, { range: { offset, length } });
  if (!object) return null;
  const bytes = await object.arrayBuffer();
  const meta = { type: found.shard.t[type], gzip: gzip === 1, etag: `"${packName.slice(0, 12)}-${offset.toString(36)}"` };
  // Keyed by build: a deployment never serves bytes of another build from this cache.
  const stored = new Response(bytes.slice(0), {
    headers: { "cache-control": IMMUTABLE, "content-type": "application/octet-stream", "x-store": JSON.stringify(meta) },
  });
  ctx.waitUntil(cache.put(cacheKey, stored));
  return { ...meta, bytes };
}

/** A stored file as a response, still gzipped when the client takes gzip. */
function respond(request: Request, file: Found, status: number, headers: Record<string, string>): Response {
  const h = new Headers(headers);
  h.set("content-type", file.type);
  if (status === 200) {
    h.set("etag", file.etag);
    if (request.headers.get("if-none-match") === file.etag) return new Response(null, { status: 304, headers: h });
  }
  const head = request.method === "HEAD";
  if (!file.gzip) return new Response(head ? null : file.bytes, { status, headers: h });
  h.append("vary", "accept-encoding");
  if (/\bgzip\b/.test(request.headers.get("accept-encoding") ?? "")) {
    h.set("content-encoding", "gzip");
    // The bytes are already gzipped: the runtime must not encode them again.
    return new Response(head ? null : file.bytes, { status, headers: h, encodeBody: "manual" } as ResponseInit);
  }
  const plain = new Response(file.bytes).body!.pipeThrough(new DecompressionStream("gzip"));
  return new Response(head ? null : plain, { status, headers: h });
}

const notFoundJson = () => Response.json({ error: "Not found" }, { status: 404, headers: { "cache-control": NO_STORE } });
const plain404 = () => new Response("Not Found", { status: 404, headers: { "cache-control": NO_STORE } });

/**
 * The language and the internal path (app/[locale]/…) of a public path, or a redirect (next-intl, as-needed).
 * `path` is decoded; the redirect is built from the raw (still encoded) segments of `raw`.
 */
export function route(head: Pick<Head, "locales" | "defaultLocale">, path: string, raw: string): { locale: string; internal: string } | { redirect: string } {
  const [, first = ""] = path.split("/");
  if (first === head.defaultLocale) {
    const [, , ...rest] = raw.split("/");
    return { redirect: `/${rest.join("/")}` };
  }
  if (first && head.locales.includes(first)) return { locale: first, internal: path.slice(1) };
  return { locale: head.defaultLocale, internal: path === "/" ? head.defaultLocale : `${head.defaultLocale}${path}` };
}

/** A same-site redirect; anything that would leave the site (//host, /\host…) is a 404 instead. */
export function redirect(url: URL, location: string, status: number): Response {
  const target = new URL(location, url);
  if (target.origin !== url.origin || /^\/[/\\]/.test(target.pathname)) return plain404();
  if (!location.includes("?")) target.search = url.search;
  const safe = `/${target.pathname.replace(/^\/+/, "")}${target.search}`;
  return new Response(null, { status, headers: { location: safe, "cache-control": REVALIDATE } });
}

/** next.config redirects, compiled by Next.js into routes-manifest.json (named groups). */
function applyRedirects(head: Head, url: URL): Response | null {
  for (const r of head.redirects) {
    let re = compiled.get(r.re);
    if (!re) compiled.set(r.re, (re = new RegExp(r.re)));
    const m = re.exec(url.pathname);
    if (m) return redirect(url, r.to.replace(/:(\w+)\*?/g, (_, name: string) => m.groups?.[name] ?? ""), r.status);
  }
  return null;
}

export async function handle(request: Request, env: Env, ctx: Ctx): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method Not Allowed", { status: 405, headers: { allow: "GET, HEAD" } });
  }
  const url = new URL(request.url);
  const build = env.BUILD;
  const head = await readHead(env, build);
  if (!head) return new Response("Service Unavailable", { status: 503, headers: { "cache-control": NO_STORE } });
  const get = (key: string) => read(env, ctx, url.origin, build, key);
  let path: string;
  try {
    path = decodeURIComponent(url.pathname);
  } catch {
    return new Response("Bad Request", { status: 400 });
  }

  // Next.js removes trailing slashes (308), then applies next.config redirects.
  if (path.length > 1 && path.endsWith("/")) return redirect(url, url.pathname.replace(/\/+$/, "") || "/", 308);
  const moved = applyRedirects(head, url);
  if (moved) return moved;

  // Chunks the static assets no longer hold: those of the previous build, for tabs opened before a deployment.
  if (path.startsWith("/_next/static/")) {
    const key = path.slice(1);
    const file = (await get(key)) ?? (env.PREV_BUILD ? await read(env, ctx, url.origin, env.PREV_BUILD, key) : null);
    return file ? respond(request, file, 200, { "cache-control": IMMUTABLE }) : plain404();
  }

  // The shadcn registry: /r/<name>.json (also /r/<name>), and palettes computed from the query.
  if (path === "/r/theme") return themeRoute(request);
  if (path.startsWith("/r/")) {
    const name = path.slice(3);
    const file = (await get(`r/${name}`)) ?? (name.endsWith(".json") ? null : await get(`r/${name}.json`));
    return file ? respond(request, file, 200, { "cache-control": "public, max-age=300" }) : notFoundJson();
  }

  if (!LOCALIZED.test(path)) {
    const file = await get(path.slice(1));
    if (file) return respond(request, file, 200, { "cache-control": REVALIDATE });
    return path.startsWith("/api/") ? notFoundJson() : plain404();
  }

  const target = route(head, path, url.pathname);
  if ("redirect" in target) return redirect(url, target.redirect, 307);
  const { internal, locale } = target;

  if (request.headers.get("rsc") === "1") {
    // App Router requests: a segment prefetch, or the payload of a whole page.
    const headers = { "cache-control": REVALIDATE, vary: RSC_VARY, "x-nextjs-stale-time": "300", "x-nextjs-prerender": "1" };
    const segment = request.headers.get("next-router-prefetch") === "1" ? request.headers.get("next-router-segment-prefetch") : null;
    if (segment) {
      const key = segment === "/_full" ? `${internal}.rsc` : `${internal}.segments${segment}.segment.rsc`;
      const file = segment.includes("..") ? null : await get(key);
      // "2": answered from the per-segment cache; a miss is a 404 the router handles.
      const seg = { ...headers, "x-nextjs-postponed": "2" };
      if (file) return respond(request, file, 200, seg);
      // A page rendered at deploy time has no segments: an empty answer sends the router to its full payload.
      if (!segment.includes("..") && (await get(`${internal}.rsc`))) return new Response(null, { status: 204, headers });
      return new Response(null, { status: 404, headers: { ...seg, "cache-control": NO_STORE } });
    }
    const file = await get(`${internal}.rsc`);
    if (file) return respond(request, file, 200, headers);
  } else {
    const file = (await get(`${internal}.html`)) ?? (await get(internal));
    if (file) return respond(request, file, 200, { "cache-control": REVALIDATE });
  }

  const page = await get(`_404/${locale}.html`);
  return page ? respond(request, page, 404, { "cache-control": NO_STORE }) : plain404();
}

const worker = {
  async fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> {
    try {
      return await handle(request, env, ctx);
    } catch (error) {
      console.error(error);
      return new Response("Internal Server Error", { status: 500, headers: { "cache-control": NO_STORE } });
    }
  },
};

export default worker;
