/** Shapes of the files written by scripts/sounds/build.mjs to public/sons/data. */

export type SoundCategory = { id: string; en: string; fr: string; count: number };

export type SoundPack = { id: string; name: string; url: string; license: string; count: number };

export type SoundEntry = {
  slug: string;
  /** English name from the file name: "Click 001", "Game over (female)". */
  title: string;
  /** soundcn's English description. */
  desc: string;
  /** Index in `categories`. */
  cat: number;
  /** Index in `packs`. */
  pack: number;
  /** File name in the Kenney pack. */
  file: string;
  /** Duration in milliseconds, from the decoded audio. */
  ms: number;
  /** Size of the MP3 in bytes. */
  bytes: number;
  /** Waveform: base64 of one byte (0–255) per bar. */
  peaks: string;
  /** English search words, and their French words. */
  en: string;
  fr: string;
};

export type SoundIndex = {
  v: string;
  total: number;
  bytes: number;
  source: { name: string; url: string; repo: string; commit: string; license: string; copyright: string };
  packs: SoundPack[];
  categories: SoundCategory[];
  sounds: SoundEntry[];
};

/** Public folder of the generated data. */
export const SOUND_DATA_URL = "/sons/data";

/** Strict slugs: lowercase letters, digits and single hyphens. */
export const SOUND_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Site path of one sound's MP3. */
export function soundAudioPath(slug: string): string {
  if (!SOUND_SLUG.test(slug)) throw new Error(`invalid sound slug: ${slug}`);
  return `${SOUND_DATA_URL}/audio/${slug}.mp3`;
}

/** The waveform bars, 0 to 1. */
export function decodePeaks(peaks: string): number[] {
  const text = typeof atob === "function" ? atob(peaks) : Buffer.from(peaks, "base64").toString("binary");
  return Array.from(text, (c) => c.charCodeAt(0) / 255);
}
