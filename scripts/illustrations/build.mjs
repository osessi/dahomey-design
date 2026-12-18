#!/usr/bin/env node
/*
 * Builds the illustration collection of the site (/illustrations) from the
 * original files of free illustration libraries, never redrawn:
 *
 *   Open Peeps, Open Doodles, Humaaans (Pablo Stanley, CC0): the SVG files
 *   their official sites offer for download, each checked against its SHA-1.
 *   IRA Design (Creative Tim, MIT): SVG.zip of creativetimofficial/ira-design
 *   at a pinned commit of its SVG branch; the outline set and the flat
 *   backgrounds only (the gradient set is left out).
 *
 * The list, titles and tags are in apps/www/lib/illustrations/entries.ts. Every
 * file is optimised, its ids prefixed and checked against an allowlist
 * (scripts/shared/svg-clean.mjs). A file that does not match its SHA-1 or is
 * refused stops the build: the counts shown on the site are the entries.
 * Writes apps/www/public/illustrations/data (generated, not committed):
 *
 *   index.json      every illustration, with its file, ratio and accent colours
 *   svg/<file>.svg  the cleaned drawings
 *
 * Usage: node scripts/illustrations/build.mjs [--force]
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { cleanSvg, viewBoxOf } from "../shared/svg-clean.mjs";
import { fileWithSha1, githubAt, sha1 } from "../shared/sources.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const LIB = path.join(root, "apps/www/lib/illustrations");
const OUT = path.join(root, "apps/www/public/illustrations/data");

/** IRA Design: the SVG branch of the repository, pinned. */
export const IRA = { repo: "creativetimofficial/ira-design", sha: "e2e7f9f6aaff3170526a67a2434732e07407fb1e", zip: "SVG.zip" };

/** Accent colours (lowercase, as the cleaned files write them) a library's art can give to the theme. */
export const ACCENTS = { "open-doodles": ["#ff5678", "#cf536d"] };

/** The official hosts a download may come from. */
const HOSTS = new Set(["cdn.prod.website-files.com", "opendoodles.s3-us-west-1.amazonaws.com", "www.dropbox.com"]);

function fingerprint(files) {
  const hash = createHash("sha256");
  for (const f of files) hash.update(readFileSync(f));
  return hash.digest("hex").slice(0, 12);
}

/** One file of the IRA zip, read without extracting anything else. */
function iraFile(zip, name) {
  if (!/^SVG\/[A-Za-z0-9 ./-]+\.svg$/.test(name) || name.includes("..")) throw new Error(`bad IRA path ${name}`);
  const res = spawnSync("unzip", ["-p", zip, name], { maxBuffer: 32 * 1024 * 1024 });
  if (res.status !== 0 || !res.stdout.length) throw new Error(`IRA: ${name} not found in ${IRA.zip}`);
  return res.stdout;
}

async function main() {
  const force = process.argv.includes("--force");
  const v = fingerprint([path.join(here, "build.mjs"), path.join(LIB, "entries.ts"), path.join(root, "scripts/shared/svg-clean.mjs")]);
  const indexFile = path.join(OUT, "index.json");
  if (!force && existsSync(indexFile)) {
    try {
      if (JSON.parse(readFileSync(indexFile, "utf8")).v === v) {
        console.log(`illustrations: up to date (${v})`);
        return;
      }
    } catch {
      // Rebuild.
    }
  }

  const { ENTRIES } = await import(pathToFileURL(path.join(LIB, "entries.ts")).href);
  const iraZip = path.join(await githubAt(IRA.repo, IRA.sha), IRA.zip);

  const tmp = `${OUT}.tmp`;
  await rm(tmp, { recursive: true, force: true });
  await mkdir(path.join(tmp, "svg"), { recursive: true });

  const entries = [];
  const failures = [];
  let bytes = 0;
  // A few downloads at a time: the hosts are small sites.
  const queue = [...ENTRIES];
  async function worker() {
    for (let e = queue.shift(); e; e = queue.shift()) {
      const file = `${e.lib}-${e.slug}`;
      try {
        let source;
        if (e.lib === "ira-design") {
          source = iraFile(iraZip, `SVG/${e.src}`);
          if (sha1(source) !== e.sha1) throw new Error(`SHA-1 mismatch for ${e.src}`);
        } else {
          const url = new URL(e.src);
          if (url.protocol !== "https:" || !HOSTS.has(url.hostname)) throw new Error(`not an official download host: ${e.src}`);
          source = await fileWithSha1([e.src], e.sha1, `illu-${file}.svg`);
          if (!source) throw new Error(`${e.src} does not match its SHA-1`);
        }
        const svg = cleanSvg(source.toString("utf8"), `il-${file}`);
        if (/gradient/i.test(svg)) throw new Error("gradient fill (only flat colour is imported)");
        const [, , w, h] = viewBoxOf(svg);
        const accents = (ACCENTS[e.lib] ?? []).filter((c) => svg.toLowerCase().includes(c));
        await writeFile(path.join(tmp, "svg", `${file}.svg`), svg);
        bytes += svg.length;
        const { src: _src, sha1: _sha1, ...rest } = e;
        entries.push({ ...rest, file, ratio: Math.round((w / h) * 1000) / 1000, ...(e.recolor && accents.length ? { accents } : {}) });
      } catch (error) {
        failures.push(`${file}: ${error.message ?? error}`);
      }
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  if (failures.length) {
    await rm(tmp, { recursive: true, force: true });
    throw new Error(`illustrations: ${failures.length} file(s) failed:\n${failures.join("\n")}`);
  }
  // Catalogue order, whatever order the downloads finished in.
  const order = new Map(ENTRIES.map((e, i) => [`${e.lib}-${e.slug}`, i]));
  entries.sort((a, b) => order.get(a.file) - order.get(b.file));
  await writeFile(path.join(tmp, "index.json"), JSON.stringify({ v, total: entries.length, entries }));
  await rm(OUT, { recursive: true, force: true });
  await rename(tmp, OUT);
  console.log(`illustrations: ${entries.length} files, ${(bytes / 1e6).toFixed(1)} MB`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
