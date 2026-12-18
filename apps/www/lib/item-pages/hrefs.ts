/*
 * Item page addresses of the catalogues that have one page per item. Client-safe: no data,
 * only the path builders the grids, the item pages and the sitemap share.
 */

/** Lowercase ASCII slug of a display name: accents dropped, anything else becomes a hyphen. */
export const toSlug = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const blockHref = (slug: string) => `/blocs/${slug}`;
/** `file` is `<library>-<slug>`, the name of the illustration's generated file. */
export const illustrationHref = (file: string) => `/illustrations/${file}`;
export const mascotHref = (slug: string) => `/mascottes/${slug}`;
export const modelHref = (slug: string) => `/3d/${slug}`;
export const isoHref = (slug: string) => `/isometriques/${slug}`;
export const soundHref = (slug: string) => `/sons/${slug}`;
/** A Fa sign by its name (« Gbe-Yeku »): /signes-du-fa/gbe-yeku. */
export const faSlug = (name: string) => toSlug(name);
export const faHref = (name: string) => `/signes-du-fa/${faSlug(name)}`;
/** A curated bot by its name (« Sènami »): /bots/senami. */
export const botSlug = (seed: string) => toSlug(seed);
export const botHref = (seed: string) => `/bots/${botSlug(seed)}`;
