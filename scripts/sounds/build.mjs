#!/usr/bin/env node
/*
 * Builds the sound collection of the site (/sons) from soundcn
 * (kapishdima/soundcn, MIT), pinned to a commit and downloaded once into the
 * cache. Only the Kenney packs are taken (CC0, see catalogue.mjs); the World
 * of Warcraft folder is refused by name, and any sound whose metadata names
 * Warcraft or Blizzard is refused too.
 *
 * soundcn ships each sound as a TypeScript module holding an MP3 (64 kb/s,
 * mono) as a data URI. The module is read as text, never run: a strict pattern
 * takes the base64 out, and the MP3 must decode. The waveform and duration come
 * from the decoded audio. Writes apps/www/public/sons/data (generated, not
 * committed):
 *
 *   index.json        source, packs, categories, and every sound
 *   audio/<slug>.mp3  the sounds
 *   report.json       what was taken and what was left out, and why
 *
 * Usage: node scripts/sounds/build.mjs [--force]
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { mkdir, readdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { githubAt } from "../shared/sources.mjs";
import { CATEGORIES, categoryOf, EXCLUDED_FOLDERS, KENNEY_PACKS, LEXICON_FR, REFUSED_MARKERS } from "./catalogue.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const OUT = path.join(root, "apps/www/public/sons/data");

/** Upstream pin. Bump deliberately, rebuild and read the report. */
export const SOURCE = {
  id: "soundcn",
  name: "soundcn",
  repo: "kapishdima/soundcn",
  sha: "7cbfbb3f56e8548b81fb26410bdcea657447d087",
  url: "https://soundcn.xyz",
  license: "MIT",
  copyright: "Copyright (c) 2026 KapishDima",
};

/** Bars in the waveform of each sound. */
export const PEAKS = 48;
/** Largest MP3 accepted (soundcn caps its files at 100 KB). */
const MAX_BYTES = 160_000;
/** Item names the registry already uses: no sound may take them. */
const RESERVED = new Set(["button", "provider"]);

/** soundcn's own naming: "phaseJump1.ogg" → "phase-jump-1". */
export function soundcnKebab(file) {
  return file
    .replace(/\.[^.]+$/, "")
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/([a-zA-Z])(\d)/g, "$1-$2")
    .replace(/(\d)([a-zA-Z])/g, "$1-$2")
    .replace(/[_\s]+/g, "-")
    .replace(/-+/g, "-")
    .toLowerCase()
    .replace(/^-|-$/g, "");
}

/**
 * The soundcn name of every .ogg under assets/, as soundcn's encoder gives
 * it (a name two files share gets the pack, and the subfolder, as a prefix).
 * Returns name → { folder, file }. Folders not listed in KENNEY_PACKS are
 * reported, never mapped.
 */
export function mapAssets(files) {
  const byName = new Map();
  for (const rel of files) {
    const name = soundcnKebab(path.posix.basename(rel));
    if (!byName.has(name)) byName.set(name, []);
    byName.get(name).push(rel);
  }
  const out = new Map();
  for (const [name, rels] of byName) {
    for (const rel of rels) {
      const parts = rel.split("/");
      let final = name;
      if (rels.length > 1) {
        const prefix = soundcnKebab(parts[0].replace(/^kenney_/, ""));
        final = parts.length > 2 ? `${prefix}-${soundcnKebab(parts.slice(1, -1).join("-"))}-${name}` : `${prefix}-${name}`;
      }
      out.set(final, { folder: parts[0], file: rel });
    }
  }
  return out;
}

/** Keeps the Kenney folders and refuses the others; `wow` is refused by name. */
export function filterFolders(folders) {
  const kept = [];
  const refused = [];
  for (const folder of folders) {
    if (Object.hasOwn(EXCLUDED_FOLDERS, folder)) refused.push({ folder, reason: EXCLUDED_FOLDERS[folder] });
    else if (Object.hasOwn(KENNEY_PACKS, folder)) kept.push(folder);
    else refused.push({ folder, reason: "not a Kenney pack checked for its licence" });
  }
  return { kept, refused };
}

const DATA_URI = /^\s*dataUri:\s*"data:audio\/mpeg;base64,([A-Za-z0-9+/]+={0,2})",?\s*$/m;
const NAME = /^\s*name:\s*"([a-z0-9]+(?:-[a-z0-9]+)*)",?\s*$/m;
const LICENSE = /^\s*license:\s*"CC0",?\s*$/m;

/**
 * The MP3 inside one soundcn sound module, read as text: the module must name
 * the sound it is filed under, say CC0, and hold one base64 MP3 data URI.
 */
export function readSoundModule(source, expectedName) {
  if (source.length > MAX_BYTES * 2) throw new Error("module too large");
  const name = NAME.exec(source)?.[1];
  if (name !== expectedName) throw new Error(`module names ${name ?? "nothing"}`);
  if (!LICENSE.test(source)) throw new Error("module is not marked CC0");
  if (REFUSED_MARKERS.test(source)) throw new Error("module names a refused source");
  const base64 = DATA_URI.exec(source)?.[1];
  if (!base64) throw new Error("no MP3 data URI");
  const mp3 = Buffer.from(base64, "base64");
  if (mp3.length > MAX_BYTES) throw new Error(`MP3 too large (${mp3.length} bytes)`);
  const id3 = mp3[0] === 0x49 && mp3[1] === 0x44 && mp3[2] === 0x33;
  const frame = mp3[0] === 0xff && (mp3[1] & 0xe0) === 0xe0;
  if (!id3 && !frame) throw new Error("not an MP3");
  return mp3;
}

/** `PEAKS` bars from decoded channels: the loudest sample of each slice, 0–255, scaled to the sound's own peak. */
export function peaksOf(channels, samples, bars = PEAKS) {
  const raw = new Float32Array(bars);
  for (let b = 0; b < bars; b++) {
    const from = Math.floor((b * samples) / bars);
    const to = Math.max(from + 1, Math.floor(((b + 1) * samples) / bars));
    let max = 0;
    for (const channel of channels) for (let i = from; i < to && i < samples; i++) max = Math.max(max, Math.abs(channel[i]));
    raw[b] = max;
  }
  const top = Math.max(...raw) || 1;
  return Buffer.from(Array.from(raw, (v) => Math.round((v / top) * 255))).toString("base64");
}

/** Search words of a sound: its name, soundcn's tags and keywords, and their French words. */
export function searchWords(name, tags = [], keywords = []) {
  const en = new Set(
    [name, ...tags, ...keywords]
      .join(" ")
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w && !/^\d+$/.test(w)),
  );
  const fr = new Set([...en].flatMap((w) => LEXICON_FR.get(w) ?? []));
  return { en: [...en].join(" "), fr: [...fr].join(" ") };
}

/** "voiceover-pack-female-game-over" → "Game over (female)"; "click-001" → "Click 001". */
export function titleOf(name, packId) {
  let rest = name;
  let note = "";
  const voice = /^voiceover-pack-(female|male|fighter)-(.+)$/.exec(name);
  if (voice) {
    rest = voice[2];
    note = voice[1];
  } else if (packId === "voiceover-pack-fighter") note = "fighter";
  const words = rest.split("-");
  const text = words.join(" ");
  const title = text.charAt(0).toUpperCase() + text.slice(1);
  return note ? `${title} (${note})` : title;
}

function listOgg(dir, rel = "") {
  const out = [];
  for (const entry of readdirSync(path.join(dir, rel)).sort()) {
    const sub = rel ? `${rel}/${entry}` : entry;
    if (statSync(path.join(dir, sub)).isDirectory()) out.push(...listOgg(dir, sub));
    else if (entry.toLowerCase().endsWith(".ogg")) out.push(sub);
  }
  return out;
}

function fingerprint(files) {
  const hash = createHash("sha256");
  for (const file of files) hash.update(readFileSync(file));
  hash.update(`${SOURCE.repo}@${SOURCE.sha}`);
  return hash.digest("hex").slice(0, 12);
}

async function main() {
  const force = process.argv.includes("--force");
  const scripts = (await readdir(here)).filter((f) => f.endsWith(".mjs")).sort().map((f) => path.join(here, f));
  const v = fingerprint(scripts);
  const indexFile = path.join(OUT, "index.json");
  if (!force && existsSync(indexFile)) {
    try {
      if (JSON.parse(readFileSync(indexFile, "utf8")).v === v) {
        console.log(`sounds: up to date (${v})`);
        return;
      }
    } catch {
      // Rebuild.
    }
  }

  const { MPEGDecoder } = await import("mpg123-decoder");
  const decoder = new MPEGDecoder();
  await decoder.ready;

  const dir = await githubAt(SOURCE.repo, SOURCE.sha);
  const assets = path.join(dir, "assets");
  const folders = readdirSync(assets).filter((f) => statSync(path.join(assets, f)).isDirectory()).sort();
  const { kept, refused: refusedFolders } = filterFolders(folders);
  if (!refusedFolders.some((r) => r.folder === "wow")) console.warn("sounds: soundcn no longer has a wow folder; check the exclusion still holds");

  // Every soundcn name, over all folders (the names depend on collisions across them),
  // then only the ones that come from a Kenney folder.
  const allFiles = folders.flatMap((folder) => listOgg(assets, folder));
  const names = mapAssets(allFiles);

  const registry = JSON.parse(readFileSync(path.join(dir, "registry.json"), "utf8"));
  const tmp = `${OUT}.tmp`;
  await rm(tmp, { recursive: true, force: true });
  await mkdir(path.join(tmp, "audio"), { recursive: true });

  const sounds = [];
  const leftOut = [];
  const packIds = Object.values(KENNEY_PACKS).map((p) => p.id);
  const catIds = CATEGORIES.map(([id]) => id);
  for (const item of registry.items) {
    if (item.type !== "registry:block") continue;
    const name = item.name;
    const meta = item.meta ?? {};
    const origin = names.get(name);
    const metaText = JSON.stringify([item.author, item.categories, meta.tags, meta.license, item.title]);
    if (!origin) {
      leftOut.push({ name, reason: "no source file in a soundcn assets folder: origin not verifiable" });
      continue;
    }
    if (!kept.includes(origin.folder)) {
      leftOut.push({ name, reason: `folder ${origin.folder} refused` });
      continue;
    }
    if (REFUSED_MARKERS.test(metaText)) {
      leftOut.push({ name, reason: "metadata names Warcraft or Blizzard" });
      continue;
    }
    if (meta.license !== "CC0" || !/^Kenney\b/.test(item.author ?? "")) {
      leftOut.push({ name, reason: `licence ${meta.license} by ${item.author}` });
      continue;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || RESERVED.has(name)) {
      leftOut.push({ name, reason: "name not usable as an item name" });
      continue;
    }
    let mp3;
    try {
      const file = path.join(dir, "registry/soundcn/sounds", name, `${name}.ts`);
      mp3 = readSoundModule(readFileSync(file, "utf8"), name);
    } catch (error) {
      leftOut.push({ name, reason: error.message });
      continue;
    }
    const decoded = decoder.decode(new Uint8Array(mp3));
    await decoder.reset();
    if (decoded.errors.length || !decoded.samplesDecoded) {
      leftOut.push({ name, reason: "MP3 does not decode" });
      continue;
    }
    const pack = KENNEY_PACKS[origin.folder];
    const words = searchWords(name, meta.tags, meta.keywords);
    await writeFile(path.join(tmp, "audio", `${name}.mp3`), mp3);
    sounds.push({
      slug: name,
      title: titleOf(name, pack.id),
      desc: typeof item.description === "string" ? item.description : "",
      cat: catIds.indexOf(categoryOf(pack.id, name)),
      pack: packIds.indexOf(pack.id),
      file: origin.file.slice(origin.folder.length + 1),
      ms: Math.round((decoded.samplesDecoded / decoded.sampleRate) * 1000),
      bytes: mp3.length,
      peaks: peaksOf(decoded.channelData, decoded.samplesDecoded),
      en: words.en,
      fr: words.fr,
    });
  }
  decoder.free();

  sounds.sort((a, b) => a.cat - b.cat || a.slug.localeCompare(b.slug, "en", { numeric: true }));
  const catCount = new Map();
  const packCount = new Map();
  for (const s of sounds) {
    catCount.set(s.cat, (catCount.get(s.cat) ?? 0) + 1);
    packCount.set(s.pack, (packCount.get(s.pack) ?? 0) + 1);
  }
  const index = {
    v,
    total: sounds.length,
    bytes: sounds.reduce((n, s) => n + s.bytes, 0),
    source: {
      name: SOURCE.name,
      url: SOURCE.url,
      repo: `https://github.com/${SOURCE.repo}`,
      commit: SOURCE.sha,
      license: SOURCE.license,
      copyright: SOURCE.copyright,
    },
    packs: Object.values(KENNEY_PACKS).map((p, i) => ({ id: p.id, name: p.name, url: p.url, license: "CC0-1.0", count: packCount.get(i) ?? 0 })),
    categories: CATEGORIES.map(([id, en, fr], i) => ({ id, en, fr, count: catCount.get(i) ?? 0 })),
    sounds,
  };
  await writeFile(path.join(tmp, "index.json"), JSON.stringify(index));
  await writeFile(
    path.join(tmp, "report.json"),
    JSON.stringify(
      {
        v,
        total: sounds.length,
        kenneyFiles: allFiles.filter((f) => kept.includes(f.split("/")[0])).length,
        refusedFolders,
        packs: Object.values(KENNEY_PACKS).map((p, i) => ({ ...p, count: packCount.get(i) ?? 0 })),
        leftOut,
      },
      null,
      2,
    ),
  );
  await rm(OUT, { recursive: true, force: true });
  await rename(tmp, OUT);
  const byReason = leftOut.reduce((m, l) => m.set(l.reason, (m.get(l.reason) ?? 0) + 1), new Map());
  console.log(
    `sounds: ${sounds.length} Kenney sounds, ${(index.bytes / 1e6).toFixed(1)} MB; left out: ` +
      ([...byReason].map(([r, n]) => `${n} (${r})`).join(", ") || "none"),
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

export { main as buildSounds };
