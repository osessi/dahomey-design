/*
 * Illustrations imported from free libraries, kept as their illustrators drew
 * them. The data (titles, tags, sources) is in entries.ts; the files are
 * fetched, checked and cleaned by scripts/illustrations/build.mjs into
 * public/illustrations/data (generated, not committed).
 */

export const ILLU_LIBRARIES = ["open-doodles", "open-peeps", "humaaans", "ira-design"] as const;
export type IlluLibraryId = (typeof ILLU_LIBRARIES)[number];

export const ILLU_SUBJECTS = ["bustes", "personnages", "scenes", "objets", "decors"] as const;
export type IlluSubject = (typeof ILLU_SUBJECTS)[number];

export const ILLU_SUBJECT_LABELS: Record<IlluSubject, string> = {
  bustes: "Bustes",
  personnages: "Personnages",
  scenes: "Scènes",
  objets: "Objets",
  decors: "Décors",
};

export type IlluLibrary = {
  id: IlluLibraryId;
  name: string;
  author: string;
  homepage: string;
  /** Short licence name, as shown on the page. */
  licence: string;
  licenceUrl: string;
  /** The licence statement, quoted from the official source. */
  quote: string;
  /** Where the files are downloaded from. */
  origin: string;
};

export const LIBRARIES: Record<IlluLibraryId, IlluLibrary> = {
  "open-peeps": {
    id: "open-peeps",
    name: "Open Peeps",
    author: "Pablo Stanley",
    homepage: "https://www.openpeeps.com",
    licence: "CC0 1.0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    quote: "The library is in the public domain under the CC0 License.",
    origin: "the ready-to-download Peeps (SVG) of openpeeps.com",
  },
  "open-doodles": {
    id: "open-doodles",
    name: "Open Doodles",
    author: "Pablo Stanley",
    homepage: "https://www.opendoodles.com",
    licence: "CC0 1.0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    quote: "You can copy, edit, remix, share, or redraw these images for any purpose without restriction under copyright or database law (CC0 license.)",
    origin: "the SVG downloads of opendoodles.com and its compositions page",
  },
  humaaans: {
    id: "humaaans",
    name: "Humaaans",
    author: "Pablo Stanley",
    homepage: "https://www.humaaans.com",
    licence: "CC0 1.0",
    licenceUrl: "https://creativecommons.org/share-your-work/public-domain/cc0/",
    quote: "Free for commercial or personal use. CC0 Public Domain License",
    origin: "the SVG scenes published on humaaans.com",
  },
  "ira-design": {
    id: "ira-design",
    name: "IRA Design",
    author: "Creative Tim",
    homepage: "https://iradesign.io",
    licence: "MIT",
    licenceUrl: "https://github.com/creativetimofficial/ira-design/blob/master/LICENSE.md",
    quote: "Every design component we use to create our products can be downloaded for free under MIT License.",
    origin: "SVG.zip of github.com/creativetimofficial/ira-design (branch SVG), outline set and flat backgrounds only",
  },
};

export type IlluEntry = {
  lib: IlluLibraryId;
  /** Unique within its library; the item is `illu-<lib>-<slug>`. */
  slug: string;
  title: string;
  subject: IlluSubject;
  tags: string[];
  /** Official download URL, or the file's path inside the pinned repository's SVG.zip (IRA Design). */
  src: string;
  /** SHA-1 of the original file: the build refuses any other content. */
  sha1: string;
  /** The art has one accent colour (and its shade) that can follow the theme. */
  recolor?: boolean;
};

/** What the build writes to public/illustrations/data/index.json, per illustration. */
export type IlluIndexEntry = Omit<IlluEntry, "src" | "sha1"> & {
  /** File name under public/illustrations/data/svg/, without .svg. */
  file: string;
  /** viewBox width / height. */
  ratio: number;
  /** The accent colours of the original, replaced by the theme when recolouring. */
  accents?: string[];
};

export type IlluIndex = { v: string; total: number; entries: IlluIndexEntry[] };

export const fileOf = (e: Pick<IlluEntry, "lib" | "slug">) => `${e.lib}-${e.slug}`;
export const itemNameOf = (e: Pick<IlluEntry, "lib" | "slug">) => `illu-${e.lib}-${e.slug}`;
export const svgPathOf = (e: Pick<IlluEntry, "lib" | "slug">) => `/illustrations/data/svg/${fileOf(e)}.svg`;
