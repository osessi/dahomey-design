import { readFileSync } from "node:fs";
import path from "node:path";
import { SOUND_SLUG, type SoundEntry, type SoundIndex } from "./types";

/** Generated data, read from disk only: never from a path built out of the request. */
const DATA_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), "public/sons/data");

let index: SoundIndex | null | undefined;
let bySlug: Map<string, SoundEntry> | undefined;

/** The generated sound index, or null when it is not generated. */
export function readSoundIndex(): SoundIndex | null {
  if (index !== undefined) return index;
  try {
    index = JSON.parse(readFileSync(path.join(DATA_DIR, "index.json"), "utf8")) as SoundIndex;
  } catch {
    index = null;
  }
  return index;
}

export function findSound(slug: string): SoundEntry | null {
  const idx = readSoundIndex();
  if (!idx) return null;
  bySlug ??= new Map(idx.sounds.map((s) => [s.slug, s]));
  return bySlug.get(slug) ?? null;
}

/** The MP3 of a sound the index lists; the file name comes from the index entry, never from the request. */
export function readSoundMp3(sound: SoundEntry): Buffer | null {
  if (!SOUND_SLUG.test(sound.slug) || findSound(sound.slug) !== sound) return null;
  try {
    return readFileSync(path.join(DATA_DIR, "audio", `${sound.slug}.mp3`));
  } catch {
    return null;
  }
}

export type SoundSummary = Pick<SoundIndex, "v" | "total" | "bytes" | "source" | "packs" | "categories">;

/** Totals, source, packs and categories, read on the server (at build for static pages). */
export function readSoundSummary(): SoundSummary | null {
  const idx = readSoundIndex();
  return idx ? { v: idx.v, total: idx.total, bytes: idx.bytes, source: idx.source, packs: idx.packs, categories: idx.categories } : null;
}
