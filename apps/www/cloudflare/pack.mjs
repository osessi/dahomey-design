/**
 * Turns a finished `next build` (apps/www/.next) into what the Cloudflare deployment serves:
 *
 * - .cf/assets: Workers static assets (public/ without public/r, _next/static, root files such as
 *   robots.txt and sitemap.xml, and a _headers file from next.config headers);
 * - .cf/store: the R2 content of the build: every prerendered page (HTML, RSC payload, segment
 *   prefetches), the 404 pages, metadata images, the whole shadcn registry (public/r plus the items
 *   app/r/[name] builds from the generated data) and _next/static, gzipped into content-addressed packs,
 *   with the index the worker reads (see cloudflare/worker.ts).
 *
 * The parts `next build` does not write to disk (registry items of the dynamic route, 404 pages,
 * metadata images) are fetched from `next start` on a free local port, so they are exactly what the
 * app answers. Usage: node cloudflare/pack.mjs (after `next build`, from apps/www).
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { promisify } from "node:util";
import zlib from "node:zlib";

const gzip = promisify(zlib.gzip);
const ROOT = process.cwd();
const NEXT = path.join(ROOT, ".next");
const OUT = path.join(ROOT, ".cf");
const ASSETS = path.join(OUT, "assets");
const STORE = path.join(OUT, "store");
const DEFAULT_LOCALE = "fr";
const LOCALES = (process.env.NEXT_PUBLIC_SITE_LOCALES ?? "fr,en").split(",").map((l) => l.trim()).filter(Boolean);
const SHARDS = 512;
const PACK_TARGET = 32 * 1024 * 1024;
const MAX_ASSETS = 19_500;
const MAX_ASSET_BYTES = 25 * 1024 * 1024;

const TYPES = {
  html: "text/html; charset=utf-8",
  rsc: "text/x-component",
  json: "application/json",
  js: "application/javascript",
  mjs: "application/javascript",
  css: "text/css; charset=utf-8",
  svg: "image/svg+xml",
  txt: "text/plain; charset=utf-8",
  xml: "application/xml",
  map: "application/json",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
  ico: "image/x-icon",
  woff: "font/woff",
  woff2: "font/woff2",
  mp3: "audio/mpeg",
  mp4: "video/mp4",
  webm: "video/webm",
  vtt: "text/vtt",
  glb: "model/gltf-binary",
  wasm: "application/wasm",
};
const COMPRESSIBLE = /^(text\/|application\/(json|javascript|xml|wasm)|image\/svg|model\/gltf\+json)/;
const typeOf = (file) => TYPES[path.extname(file).slice(1).toLowerCase()] ?? "application/octet-stream";

function* walk(dir, rel = "") {
  for (const d of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    const r = rel ? `${rel}/${d.name}` : d.name;
    if (d.isDirectory()) yield* walk(dir, r);
    else if (d.isFile()) yield r;
  }
}

/** key → { data: Buffer | string (a file to read), type }: files are read when packed, not held in memory. */
const files = new Map();
const add = (key, data, type) => files.set(key, { data, type });
const load = (data) => (typeof data === "string" ? fs.readFileSync(data) : data);

// 1. Prerendered pages and route bodies of `next build`.
const APP = path.join(NEXT, "server/app");
const rootBodies = [];
const meta = (base) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(APP, `${base}.meta`), "utf8"));
  } catch {
    return {};
  }
};
const skipped = new Set();
let pages = 0;
for (const rel of walk(APP)) {
  if (rel.includes("[") || /^_(not-found|global-error)/.test(rel)) continue;
  if (rel.endsWith(".html")) {
    const base = rel.slice(0, -5);
    if ((meta(base).status ?? 200) !== 200) {
      skipped.add(base);
      continue;
    }
    add(rel, path.join(APP, rel), TYPES.html);
    pages++;
  } else if (rel.endsWith(".body")) {
    const base = rel.slice(0, -5);
    const m = meta(base);
    if ((m.status ?? 200) !== 200) continue;
    if (!base.includes("/") && base.includes(".")) rootBodies.push(base);
    else add(base, path.join(APP, rel), m.headers?.["content-type"] ?? typeOf(base));
  }
}
for (const rel of walk(APP)) {
  if (rel.includes("[")) continue;
  const seg = rel.match(/^(.*)\.segments\/(.*)\.segment\.rsc$/);
  const rsc = seg ? null : rel.match(/^(.*)\.rsc$/);
  const base = seg?.[1] ?? rsc?.[1];
  if (!base || !files.has(`${base}.html`)) continue;
  // The _full segment is the page's .rsc: stored once (the worker maps it).
  if (seg && seg[2] === "_full") continue;
  add(rel, path.join(APP, rel), TYPES.rsc);
}
console.log(`pages: ${pages} (${skipped.size} not served: ${[...skipped].slice(0, 5).join(", ")}…)`);

// 2. The registry files of public/r.
for (const rel of walk(path.join(ROOT, "public/r"))) add(`r/${rel}`, path.join(ROOT, "public/r", rel), typeOf(rel));

// 3. _next/static, also kept in R2 for the tabs of the previous build.
for (const rel of walk(path.join(NEXT, "static"))) add(`_next/static/${rel}`, path.join(NEXT, "static", rel), typeOf(rel));

// 4. What only a running server answers.
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
function dynamicRegistryNames() {
  const icons = readJson("public/icons/data/index.json");
  const sets = icons.sets;
  return [
    ...icons.names.split("|").map((name, i) => `icon-${sets[icons.set[i]].id}-${name}.json`),
    ...readJson("public/logos/data/index.json").logos.map((l) => `logo-${l.slug}.json`),
    ...readJson("public/flags/data/index.json").flags.map((f) => `flag-${f.id}.json`),
    ...readJson("public/maps/data/index.json").maps.map((m) => `map-${m.id}.json`),
    ...readJson("public/sons/data/index.json").sounds.map((s) => `sound-${s.slug}.json`),
    ...readJson("public/illustrations/data/index.json").entries.map((e) => `illu-${e.file}.json`),
  ];
}

const freePort = () =>
  new Promise((resolve) => {
    const srv = net.createServer().listen(0, () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });

async function crawl() {
  const port = await freePort();
  // Not bound to 127.0.0.1: the language rewrites of proxy.ts go to localhost, which must be this same server.
  const server = spawn("npx", ["next", "start", "-p", String(port)], { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"] });
  const origin = `http://localhost:${port}`;
  try {
    for (let i = 0; ; i++) {
      try {
        await fetch(`${origin}/robots.txt`);
        break;
      } catch {
        if (i > 120) throw new Error("next start did not answer");
        await new Promise((r) => setTimeout(r, 500));
      }
    }
    const get = async (url, expect = 200, headers = {}) => {
      const res = await fetch(origin + url, { headers });
      if (res.status !== expect) throw new Error(`${url}: ${res.status}`);
      return { data: Buffer.from(await res.arrayBuffer()), type: res.headers.get("content-type") ?? typeOf(url) };
    };

    // The 404 page of each language.
    for (const locale of LOCALES) {
      const prefix = locale === DEFAULT_LOCALE ? "" : `/${locale}`;
      const { data } = await get(`${prefix}/__cf-missing-page`, 404);
      add(`_404/${locale}.html`, data, TYPES.html);
    }

    const routes = Object.keys(readJson(".next/app-path-routes-manifest.json"));

    // Pages rendered on request (e.g. reading the environment with connection()), without other
    // parameters than the language: stored as they render with this build's environment.
    let dynamicPages = 0;
    for (const r of routes.filter((r) => /^\/\[locale\](\/[^[\]]+)*\/page$/.test(r))) {
      const page = r.slice("/[locale]".length, -"/page".length);
      for (const locale of LOCALES) {
        const key = `${locale}${page}`;
        if (files.has(`${key}.html`)) continue;
        const prefix = locale === DEFAULT_LOCALE ? "" : `/${locale}`;
        const res = await fetch(`${origin}${prefix}${page || "/"}`);
        if (res.status !== 200) continue;
        add(`${key}.html`, Buffer.from(await res.arrayBuffer()), TYPES.html);
        add(`${key}.rsc`, (await get(`${prefix}${page || "/"}`, 200, { RSC: "1" })).data, TYPES.rsc);
        dynamicPages++;
      }
    }
    console.log(`pages rendered on request: ${dynamicPages}`);

    // Metadata image routes of the language layouts (opengraph-image, twitter-image…).
    const images = routes
      .filter((r) => /^\/\[locale\](\/[^[\]]+)*\/(opengraph-image|twitter-image)[^/]*\/route$/.test(r))
      .map((r) => r.slice("/[locale]".length, -"/route".length));
    for (const locale of LOCALES) {
      for (const image of images) {
        const { data, type } = await get(`/${locale}${image}`);
        add(`${locale}${image}`, data, type);
      }
    }
    console.log(`metadata images: ${images.length * LOCALES.length}`);

    // Registry items app/r/[name] builds from the generated data.
    const names = dynamicRegistryNames().filter((n) => !files.has(`r/${n}`));
    let done = 0;
    const queue = [...names];
    await Promise.all(
      Array.from({ length: 24 }, async () => {
        for (let name; (name = queue.shift()); ) {
          const { data } = await get(`/r/${name}`);
          add(`r/${name}`, data, TYPES.json);
          if (++done % 5000 === 0) console.log(`  registry items: ${done}/${names.length}`);
        }
      }),
    );
    console.log(`dynamic registry items: ${names.length}`);
  } finally {
    server.kill("SIGTERM");
  }
}
await crawl();

// 5. Static assets.
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(ASSETS, { recursive: true });
let assetCount = 0;
const copy = (from, to) => {
  const size = fs.statSync(from).size;
  if (size > MAX_ASSET_BYTES) throw new Error(`static asset over 25 MiB: ${from}`);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  assetCount++;
};
for (const rel of walk(path.join(ROOT, "public"))) {
  if (rel.startsWith("r/") || path.basename(rel).startsWith(".")) continue;
  copy(path.join(ROOT, "public", rel), path.join(ASSETS, rel));
}
for (const rel of walk(path.join(NEXT, "static"))) copy(path.join(NEXT, "static", rel), path.join(ASSETS, "_next/static", rel));
for (const name of rootBodies) copy(path.join(APP, `${name}.body`), path.join(ASSETS, name));
const routesManifest = readJson(".next/routes-manifest.json");
const headerRules = ["/_next/static/*", "  Cache-Control: public, max-age=31536000, immutable"];
for (const h of routesManifest.headers ?? []) {
  const m = h.source.match(/^((?:\/[\w.-]+)+)\/:\w+\*$/);
  if (!m) throw new Error(`header source not supported by _headers: ${h.source}`);
  headerRules.push(`${m[1]}/*`, ...h.headers.map((x) => `  ${x.key}: ${x.value}`));
}
fs.writeFileSync(path.join(ASSETS, "_headers"), `${headerRules.join("\n")}\n`);
// Workers static assets refuse a project over 20,000 files (free plan).
if (assetCount > MAX_ASSETS) throw new Error(`${assetCount} static assets: over the ${MAX_ASSETS} budget`);

// 6. R2 store: gzip, dedupe by content, pack by content hash.
const sha = (buf) => createHash("sha256").update(buf).digest("hex");
const blobs = new Map(); // content hash → { data, gzip, cls }
const entries = []; // [key, hash, type]
let raw = 0;
const keys = [...files.keys()].sort();
await Promise.all(
  Array.from({ length: 8 }, async (_, w) => {
    for (let i = w; i < keys.length; i += 8) {
      const key = keys[i];
      const { data: source, type } = files.get(key);
      const data = load(source);
      raw += data.length;
      const h = sha(data);
      entries.push([key, h, type]);
      if (blobs.has(h)) continue;
      blobs.set(h, null);
      const z = COMPRESSIBLE.test(type);
      // Separate packs per kind: a change in one kind leaves the packs of the others as they are.
      const cls = key.startsWith("_next/") ? "static" : key.startsWith("r/") ? "registry" : key.includes(".segments/") ? "segments" : "pages";
      blobs.set(h, { data: z ? await gzip(data, { level: 9 }) : data, gzip: z, cls });
    }
  }),
);
files.clear();

const byClass = {};
for (const [h, b] of blobs) (byClass[b.cls] ??= []).push([h, b]);
const location = new Map(); // content hash → [packName, offset, length, gzip]
fs.mkdirSync(path.join(STORE, "pk"), { recursive: true });
const packs = [];
for (const [cls, list] of Object.entries(byClass)) {
  const size = list.reduce((s, [, b]) => s + b.data.length, 0);
  const n = Math.max(1, Math.round(size / PACK_TARGET));
  const buckets = Array.from({ length: n }, () => []);
  for (const item of list) buckets[parseInt(item[0].slice(0, 8), 16) % n].push(item);
  for (const bucket of buckets) {
    if (!bucket.length) continue;
    bucket.sort((a, b) => (a[0] < b[0] ? -1 : 1));
    const body = Buffer.concat(bucket.map(([, b]) => b.data));
    const name = sha(body).slice(0, 32);
    let offset = 0;
    for (const [h, b] of bucket) {
      location.set(h, [name, offset, b.data.length, b.gzip ? 1 : 0]);
      offset += b.data.length;
    }
    fs.writeFileSync(path.join(STORE, "pk", name), body);
    packs.push({ name, cls, size: body.length });
  }
}

const hashKey = (key) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
};
const shardData = Array.from({ length: SHARDS }, () => ({ p: [], t: [], e: {} }));
for (const [key, h, type] of entries.sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
  const s = shardData[hashKey(key) % SHARDS];
  const [pack, offset, length, z] = location.get(h);
  let pi = s.p.indexOf(pack);
  if (pi < 0) pi = s.p.push(pack) - 1;
  let ti = s.t.indexOf(type);
  if (ti < 0) ti = s.t.push(type) - 1;
  s.e[key] = [pi, offset, length, ti, z];
}
const build = fs.readFileSync(path.join(NEXT, "BUILD_ID"), "utf8").trim();
const shardBuffers = shardData.map((s) => Buffer.from(JSON.stringify(s)));
const table = [];
let at = 0;
for (const b of shardBuffers) {
  table.push([at, b.length]);
  at += b.length;
}
const redirects = (routesManifest.redirects ?? [])
  .filter((r) => !r.internal)
  .map((r) => ({ re: r.regex, to: r.destination, status: r.statusCode ?? (r.permanent ? 308 : 307) }));
fs.mkdirSync(path.join(STORE, "idx", build), { recursive: true });
fs.writeFileSync(path.join(STORE, "idx", build, "shards"), Buffer.concat(shardBuffers));
fs.writeFileSync(
  path.join(STORE, "idx", build, "head.json"),
  JSON.stringify({ build, locales: LOCALES, defaultLocale: DEFAULT_LOCALE, redirects, shards: table }),
);
fs.writeFileSync(path.join(STORE, "build.json"), JSON.stringify({ build, packs: packs.map((p) => p.name) }, null, 2));

const stored = packs.reduce((s, p) => s + p.size, 0);
const mb = (n) => `${(n / 1024 / 1024).toFixed(1)} MB`;
console.log(
  [
    `build ${build}`,
    `static assets: ${assetCount} files`,
    `R2 keys: ${entries.length} (${blobs.size} distinct), raw ${mb(raw)} → stored ${mb(stored)} in ${packs.length} packs`,
    ...Object.entries(byClass).map(([cls]) => {
      const ps = packs.filter((p) => p.cls === cls);
      return `  ${cls}: ${ps.length} packs, ${mb(ps.reduce((s, p) => s + p.size, 0))}`;
    }),
    `index: ${SHARDS} shards, ${mb(at)}, largest ${(Math.max(...shardBuffers.map((b) => b.length)) / 1024).toFixed(0)} KB`,
  ].join("\n"),
);
