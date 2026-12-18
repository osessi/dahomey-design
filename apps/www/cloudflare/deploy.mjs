/**
 * Sends the build packed by cloudflare/pack.mjs to R2, then deploys the worker on it.
 *
 * 1. Upload: only the packs R2 does not hold yet (packs are named by their content, so an unchanged
 *    pack, e.g. most of the registry, is never sent again), then the build's index. Parallel.
 * 2. Deploy: `wrangler deploy` with BUILD = this build; the previous one stays as PREV_BUILD.
 *    The switch is atomic: until then the live worker keeps reading the previous build.
 * 3. Clean: builds older than the previous one, and packs no kept build uses, are deleted.
 *
 * meta/state.json in the bucket records the packs present and the builds. Authentication is
 * wrangler's: `wrangler login` locally, CLOUDFLARE_API_TOKEN (+ CLOUDFLARE_ACCOUNT_ID) in CI.
 * Usage (from apps/www): node cloudflare/deploy.mjs [--upload-only] [--dry-run]
 */
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const ROOT = process.cwd();
const STORE = path.join(ROOT, ".cf/store");
const BUCKET = process.env.CF_PAGES_BUCKET ?? "dahomey-design-pages";
const WRANGLER = path.join(ROOT, "node_modules/.bin/wrangler");
const uploadOnly = process.argv.includes("--upload-only");
const dryRun = process.argv.includes("--dry-run");
const CONCURRENCY = Number(process.env.CF_UPLOAD_CONCURRENCY ?? 6);

const wrangler = async (args) => {
  if (dryRun && !["get"].includes(args[2])) return console.log(`[dry run] wrangler ${args.join(" ")}`);
  for (let attempt = 1; ; attempt++) {
    try {
      return await run(WRANGLER, args, { cwd: ROOT, maxBuffer: 64 * 1024 * 1024, env: { ...process.env, WRANGLER_SEND_METRICS: "false" } });
    } catch (error) {
      if (attempt >= 3 || args[2] === "get") throw error;
      console.warn(`retry ${attempt}: wrangler ${args.slice(0, 4).join(" ")}`);
    }
  }
};
const put = (key, file, type = "application/octet-stream") =>
  wrangler(["r2", "object", "put", `${BUCKET}/${key}`, "--file", file, "--content-type", type, "--remote"]);
const del = (key) => wrangler(["r2", "object", "delete", `${BUCKET}/${key}`, "--remote"]);

async function pool(items, n, fn) {
  const queue = [...items];
  await Promise.all(Array.from({ length: Math.min(n, queue.length) }, async () => {
    for (let item; (item = queue.shift()) !== undefined; ) await fn(item);
  }));
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cf-deploy-"));
async function readState() {
  const file = path.join(tmp, "state.json");
  try {
    await wrangler(["r2", "object", "get", `${BUCKET}/meta/state.json`, "--file", file, "--remote"]);
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    if (!/not found|does not exist|NoSuchKey|10007/i.test(`${error.stdout ?? ""}${error.stderr ?? ""}${error.message}`)) throw error;
    return { packs: [], builds: [], live: null, previous: null };
  }
}
let state;
let saving = Promise.resolve();
const saveState = () =>
  (saving = saving.then(() => {
    const file = path.join(tmp, "state-out.json");
    fs.writeFileSync(file, JSON.stringify(state));
    return put("meta/state.json", file, "application/json");
  }));

const { build, packs } = JSON.parse(fs.readFileSync(path.join(STORE, "build.json"), "utf8"));
state = await readState();
const present = new Set(state.packs);
const todo = packs.filter((p) => !present.has(p));
const size = (p) => fs.statSync(path.join(STORE, "pk", p)).size;
const mb = (n) => `${(n / 1024 / 1024).toFixed(1)} MB`;
console.log(`build ${build}: ${packs.length} packs, ${todo.length} to send (${mb(todo.reduce((s, p) => s + size(p), 0))})`);

const started = Date.now();
let sent = 0;
await pool(todo, CONCURRENCY, async (p) => {
  await put(`pk/${p}`, path.join(STORE, "pk", p));
  present.add(p);
  state.packs = [...present];
  await saveState();
  console.log(`  ${++sent}/${todo.length} pk/${p} (${mb(size(p))})`);
});
await put(`idx/${build}/shards`, path.join(STORE, "idx", build, "shards"));
await put(`idx/${build}/head.json`, path.join(STORE, "idx", build, "head.json"), "application/json");
state.builds = [...state.builds.filter((b) => b.build !== build), { build, packs, at: new Date().toISOString() }];
await saveState();
console.log(`uploaded in ${((Date.now() - started) / 1000).toFixed(0)} s`);

if (!uploadOnly) {
  const previous = state.live && state.live !== build ? state.live : state.previous;
  const vars = ["--var", `BUILD:${build}`, ...(previous ? ["--var", `PREV_BUILD:${previous}`] : [])];
  const { stdout } = (await wrangler(["deploy", ...vars])) ?? {};
  if (stdout) console.log(stdout.trim());
  state.previous = previous ?? null;
  state.live = build;

  // Keep the live build and the previous one (its chunks still serve open tabs).
  const keep = state.builds.filter((b) => b.build === build || b.build === previous);
  const drop = state.builds.filter((b) => !keep.includes(b));
  const used = new Set(keep.flatMap((b) => b.packs));
  const unused = state.packs.filter((p) => !used.has(p));
  await pool(
    [...drop.flatMap((b) => [`idx/${b.build}/shards`, `idx/${b.build}/head.json`]), ...unused.map((p) => `pk/${p}`)],
    CONCURRENCY,
    del,
  );
  state.builds = keep;
  state.packs = state.packs.filter((p) => used.has(p));
  await saveState();
  console.log(`live: ${build}${previous ? ` (previous ${previous})` : ""}; removed ${drop.length} old builds, ${unused.length} packs`);
}
fs.rmSync(tmp, { recursive: true, force: true });
