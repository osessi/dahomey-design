/*
 * Simple Icons (simple-icons/simple-icons, CC0-1.0): one-colour brand icons of
 * tools and services, shown on the logo page as « Outils et intégrations ».
 *
 * Everything here is pure: reading the data file (JSON, parsed as data), the
 * licence policy for icons that carry a licence of their own, matching brands
 * the collection already has, and building each drawing in the brand's
 * official colour from the icon's single path.
 */
import { slugify } from "./slugify.mjs";

export const SIMPLE_ICONS = {
  id: "simple-icons",
  name: "Simple Icons",
  repo: "simple-icons/simple-icons",
  // Release 16.39.0.
  sha: "bc45c48635e9d453cae891be6f68c1cd665a383b",
  version: "16.39.0",
  url: "https://simpleicons.org",
  license: "CC0-1.0",
  copyright: "Simple Icons Collaborators",
};

/**
 * Licences an icon may carry and still be redistributed, modified (cleaned and
 * filled with its colour) and installed: public domain, or permissive with an
 * attribution kept in the installed file. Anything else (share-alike,
 * non-commercial, no-derivatives, GPL family, MPL, « custom ») leaves the icon out.
 */
export const FREE_LICENSES = new Set(["CC0-1.0", "Unlicense"]);
export const ATTRIBUTION_LICENSES = new Set(["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "CC-BY-2.5", "CC-BY-3.0", "CC-BY-4.0"]);

/** null when the icon may be used; else why not. */
export function licenseRefusal(icon) {
  if (!icon.license) return null;
  const type = icon.license.type;
  if (FREE_LICENSES.has(type) || ATTRIBUTION_LICENSES.has(type)) return null;
  return `licence ${type}`;
}

/** Simple Icons' own slug of an icon (its file name), as its SDK computes it. */
const SLUG_CHARS = { "+": "plus", ".": "dot", "&": "and", đ: "d", ħ: "h", ı: "i", ĸ: "k", ŀ: "l", ł: "l", ß: "ss", ŧ: "t", ø: "o" };
export function simpleIconSlug(icon) {
  if (icon.slug) return icon.slug;
  return icon.title
    .toLowerCase()
    .replace(/[+.&đħıĸŀłßŧø]/g, (c) => SLUG_CHARS[c])
    .normalize("NFD")
    .replace(/[^a-z\d]/g, "");
}

/** Other names of the brand: « also known as » and the titles of its duplicates. Former names are not the same mark. */
export const otherNames = (icon) => [...(icon.aliases?.aka ?? []), ...(icon.aliases?.dup ?? []).map((d) => d.title)].filter((n) => typeof n === "string");

/** Reads data/simple-icons.json (an array of plain records) and checks each record's shape. */
export function readSimpleIconsData(text) {
  const data = JSON.parse(text);
  if (!Array.isArray(data)) throw new Error("simple-icons.json: not an array");
  for (const icon of data) {
    if (typeof icon?.title !== "string" || !/^[0-9A-F]{6}$/i.test(icon.hex ?? "") || typeof icon.source !== "string") {
      throw new Error(`simple-icons.json: bad record ${JSON.stringify(icon).slice(0, 80)}`);
    }
    if (icon.slug !== undefined && !/^[a-z0-9_]+$/.test(icon.slug)) throw new Error(`simple-icons.json: bad slug ${icon.slug}`);
  }
  return data;
}

/*
 * Brand matching against the logos already in the collection. A name is split
 * into a parent prefix (Google, Adobe, Microsoft…) and a core without the usual
 * suffixes (.js, .io, AI, Cloud…). Two names are the same brand when their
 * whole names agree, or their cores agree and their parents do not differ
 * (« Google Chrome » is « Chrome », « Apple Pay » is not « Google Pay »).
 */
const PARENT = /^(adobe|aws|amazon|google|microsoft|apple|the)-(.+)$/;
export function brandParts(name) {
  const slug = slugify(name);
  const m = PARENT.exec(slug);
  return {
    whole: slug.replace(/-/g, ""),
    prefix: m ? m[1] : "",
    core: (m ? m[2] : slug).replace(/-(js|io|dev|app|ai|hq|inc|cloud)$/, "").replace(/-/g, ""),
  };
}

/** Simple Icons titles the matching would take for a brand of the collection, but whose mark differs. */
export const NOT_THE_SAME = new Set(["Meta AI", "Elastic Cloud", "OpenTofu", "Slides", "Socket", "SVG.js"]);

/** Simple Icons titles that are a logo of the collection under another name: title → slug. */
export const SAME_AS = { X: "x-formerly-twitter" };

/** A matcher over the collection's logos: the logo a Simple Icons icon duplicates, or null. */
export function createBrandMatcher(logos) {
  const whole = new Map();
  const core = new Map();
  for (const logo of logos) {
    for (const name of [logo.title, ...(logo.aliases ?? [])]) {
      const p = brandParts(name);
      if (!whole.has(p.whole)) whole.set(p.whole, logo);
      if (!core.has(p.core)) core.set(p.core, []);
      core.get(p.core).push({ prefix: p.prefix, logo });
    }
  }
  const bySlug = new Map(logos.map((l) => [l.slug, l]));
  return (icon) => {
    if (SAME_AS[icon.title]) return bySlug.get(SAME_AS[icon.title]) ?? null;
    if (NOT_THE_SAME.has(icon.title)) return null;
    const names = [icon.title, ...otherNames(icon)].map(brandParts);
    for (const p of names) if (whole.has(p.whole)) return whole.get(p.whole);
    for (const p of names) {
      const hit = (core.get(p.core) ?? []).find((c) => !c.prefix || !p.prefix || c.prefix === p.prefix);
      if (hit) return hit.logo;
    }
    return null;
  };
}

/* Contrast of the brand colour against the page's two tile backgrounds. */
const BACKGROUND = { light: "f3f2ed", dark: "151610" };

function luminance(hex) {
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/**
 * Below these contrasts with a background, the brand colour all but disappears
 * on it (dark backgrounds need more: deep blues and greys sink into them at icon sizes).
 */
export const MIN_CONTRAST = { light: 1.5, dark: 2 };

/**
 * The colours of an icon's drawings. Its official colour on both backgrounds
 * when it reads on both (one file); otherwise a light and a dark file, the one
 * where the colour would vanish in the brand's plain white (dark backgrounds)
 * or black (light backgrounds) version.
 */
export function iconColours(hex) {
  const colour = `#${hex.toUpperCase()}`;
  const onLight = contrast(hex, BACKGROUND.light) >= MIN_CONTRAST.light;
  const onDark = contrast(hex, BACKGROUND.dark) >= MIN_CONTRAST.dark;
  if (onLight && onDark) return { single: colour };
  return { light: onLight ? colour : "#000000", dark: onDark ? colour : "#FFFFFF", mono: onLight ? "dark" : "light" };
}

/** The upstream file holds one path in a 24×24 box, and nothing else. */
const ICON_FILE = /^<svg role="img" viewBox="0 0 24 24" xmlns="http:\/\/www\.w3\.org\/2000\/svg"><title>[^<]*<\/title><path d="([^"]+)"\/><\/svg>\s*$/;
const PATH_DATA = /^[mM][-mzlhvcsqtaeMZLHVCSQTAE\d,. ]+$/;

/** The icon's drawing in one colour, built from its path only (the caller still runs it through cleanSvg). */
export function iconSvg(file, colour) {
  const m = ICON_FILE.exec(file);
  if (!m || !PATH_DATA.test(m[1])) return null;
  if (!/^#[0-9A-F]{6}$/.test(colour)) throw new Error(`bad colour ${colour}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="${colour}" d="${m[1]}"/></svg>`;
}
