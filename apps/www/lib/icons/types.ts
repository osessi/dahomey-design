/** Shapes of the files written by scripts/icons/build.mjs to public/icons/data. */

export type IconSetInfo = {
  id: string;
  name: string;
  /** SPDX identifier. */
  license: string;
  copyright: string;
  url: string;
  /** Licence text served by the site. */
  licenseUrl: string;
  /** Version of the upstream set, when the package states it. */
  version: string | null;
  /** npm package and version the icons come from. */
  pkg: string;
  count: number;
  brands: number;
  duplicates: number;
  unsupported: number;
};

export type IconCategory = { id: string; fr: string; en: string; count: number };

export type IconIndexFile = {
  /** Version of the data (hash of the sets and the build script). */
  v: string;
  total: number;
  chunks: number;
  sets: IconSetInfo[];
  categories: IconCategory[];
  /** Icon names joined with "|", in display order. */
  names: string;
  /** Per icon, in display order: index in `sets`, in `categories`, chunk number, flags. */
  set: number[];
  cat: number[];
  chunk: number[];
  /** 1: the set's own filled drawing, 2: its own duotone, 4: drawn with filled shapes. */
  flags: number[];
};

export type IconSearchFile = {
  v: string;
  /** Keyword vocabulary (English, from names and the sets' tags). */
  words: string[];
  /** French words for some of the vocabulary. */
  fr: Record<string, string[]>;
  /** Keywords of each icon, as indexes in `words`, in display order. */
  icons: number[][];
};

export type IconIndex = IconIndexFile & { list: string[]; ids: string[]; chunkStart: number[] };

export const FLAG_NATIVE_FILL = 1;
export const FLAG_NATIVE_DUOTONE = 2;
export const FLAG_FILLED_SET = 4;

/** Adds the per-icon lists derived from the file. */
export function expandIndex(file: IconIndexFile): IconIndex {
  const list = file.names.split("|");
  const ids = list.map((name, i) => `${file.sets[file.set[i]].id}-${name}`);
  const chunkStart: number[] = [];
  file.chunk.forEach((c, i) => {
    if (chunkStart[c] === undefined) chunkStart[c] = i;
  });
  return { ...file, list, ids, chunkStart };
}

/** "arrow-up-right" → "Arrow up right". */
export function iconLabel(name: string): string {
  const text = name.replace(/-/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}
