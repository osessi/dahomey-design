// Builds the 3D collection: each three/objects/<slug>.py runs in Blender (headless), which
// exports a raw .glb, renders a 1024 px PNG and writes the object's metadata. The .glb is then
// compressed (meshopt) into public/3d, the PNG quantised at 512 and 1024 px, and the catalogue
// (lib/model-3d/catalog.json) rewritten from every object's metadata.
//   node three/build-all.mjs [slug...] [--no-blender] [--samples N]
// Blender is looked up in $BLENDER, then in the usual macOS location.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, meshopt, prune } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";

const here = dirname(fileURLToPath(import.meta.url));
const www = join(here, "..");
const OUT = join(here, ".out");
const PUBLIC = join(www, "public/3d");
const CATALOG = join(www, "lib/model-3d/catalog.json");
const BLENDER = process.env.BLENDER ?? "/Applications/Blender.app/Contents/MacOS/Blender";

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(name);
const opt = (name, fallback) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : fallback);
const samples = opt("--samples", "160");
const jobs = Number(opt("--jobs", "3"));
const only = argv.filter((a, i) => !a.startsWith("--") && !["--samples", "--jobs"].includes(argv[i - 1]));

const objects = readdirSync(join(here, "objects"))
  .filter((f) => f.endsWith(".py"))
  .map((f) => f.slice(0, -3))
  .filter((slug) => !only.length || only.includes(slug));

mkdirSync(OUT, { recursive: true });
mkdirSync(PUBLIC, { recursive: true });

function run(cmd, args) {
  const res = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (res.status !== 0) {
    process.stderr.write(res.stdout + res.stderr);
    throw new Error(`${cmd} ${args.join(" ")} failed`);
  }
  return res.stdout;
}

function blender(slug) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const child = spawn(BLENDER, ["-b", "--factory-startup", "-P", join(here, "objects", `${slug}.py`), "--", OUT, "--samples", samples]);
    let log = "";
    child.stdout.on("data", (b) => (log += b));
    child.stderr.on("data", (b) => (log += b));
    child.on("close", (code) => {
      if (code !== 0 || /Traceback|Error:/.test(log)) {
        process.stderr.write(log);
        reject(new Error(`Blender failed on ${slug}`));
      } else {
        console.log(`blender  ${slug.padEnd(16)} ${((Date.now() - started) / 1000).toFixed(1)} s`);
        resolve();
      }
    });
  });
}

if (!flag("--no-blender")) {
  // A few Blender processes at once: each renders on the GPU and models on one core.
  const queue = [...objects];
  await Promise.all(Array.from({ length: Math.max(1, jobs) }, async () => {
    while (queue.length) await blender(queue.shift());
  }));
}

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });

const quantisePng = (src, dest, size) => {
  const tmp = join(OUT, `tmp-${size}.png`);
  run("sips", ["-Z", String(size), src, "--out", tmp]);
  run("pngquant", ["--force", "--quality=70-95", "--speed=1", "--strip", "--output", dest, tmp]);
};

for (const slug of objects) {
  const raw = join(OUT, `${slug}.raw.glb`);
  if (!existsSync(raw)) throw new Error(`${raw} is missing: run Blender first`);
  const doc = await io.read(raw);
  await doc.transform(dedup(), prune(), meshopt({ encoder: MeshoptEncoder, level: "high" }));
  const glb = join(PUBLIC, `${slug}.glb`);
  await io.write(glb, doc);
  quantisePng(join(OUT, `${slug}.png`), join(PUBLIC, `${slug}.png`), 512);
  quantisePng(join(OUT, `${slug}.png`), join(PUBLIC, `${slug}@2x.png`), 1024);
  console.log(`glb      ${slug.padEnd(16)} ${(statSync(glb).size / 1024).toFixed(0)} KB`);
}

// The catalogue lists every object that has a built model, in family order then title.
const FAMILIES = ["tech", "marque", "objets", "afrique"];
const entries = readdirSync(OUT)
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(join(OUT, f), "utf8")))
  .filter((m) => existsSync(join(PUBLIC, `${m.slug}.glb`)) && existsSync(join(here, "objects", `${m.slug}.py`)))
  .map((m) => ({
    slug: m.slug,
    title: m.title,
    family: m.family,
    description: m.description,
    hover: m.hover,
    tags: m.tags,
    triangles: m.triangles,
    bytes: statSync(join(PUBLIC, `${m.slug}.glb`)).size,
  }))
  .sort((a, b) => FAMILIES.indexOf(a.family) - FAMILIES.indexOf(b.family) || a.title.localeCompare(b.title, "fr"));
for (const e of entries) if (!FAMILIES.includes(e.family)) throw new Error(`${e.slug}: unknown family ${e.family}`);
writeFileSync(CATALOG, JSON.stringify(entries, null, 2) + "\n");
console.log(`catalog  ${entries.length} objects`);

// The registry items, the generated components and the count follow the catalogue.
await import("./registry.mjs");
