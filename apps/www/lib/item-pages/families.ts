/*
 * The catalogues with one page per item, read on the server (at build for the static site):
 * the item pages' params, the sitemap and the ⌘K search all come from here, so a page,
 * its sitemap entry and its search record never drift apart.
 */
import { BLOCK_FAMILY_LABELS, BLOCKS } from "@/lib/blocks/catalog";
import { CURATED_BOTS } from "@/lib/bots/curated";
import { KIND_LABELS } from "@/lib/bots/labels";
import { SIGNS } from "@/lib/fa-signs/catalogue";
import { ENTRIES as ILLUSTRATIONS } from "@/lib/illustrations/entries";
import { fileOf, ILLU_SUBJECT_LABELS, LIBRARIES } from "@/lib/illustrations/types";
import { FIGURES } from "@/lib/isometric/catalogue";
import { MASCOTS } from "@/lib/mascots/catalog";
import { FAMILY_LABELS, MODELS } from "@/lib/model-3d/catalog";
import { readSoundIndex } from "@/lib/sounds/server";
import { ISO_CATEGORY_LABELS } from "@/registry/dahomey/ui/isometric/types";
import { blockHref, botHref, botSlug, faHref, faSlug, illustrationHref, isoHref, mascotHref, modelHref, soundHref } from "./hrefs";

export type ItemPageEntry = {
  slug: string;
  href: string;
  title: string;
  /** One sentence for search results and metadata, in French. */
  description: string;
  /** The family, category or library the item belongs to. */
  group: string;
  /** Extra search words. */
  keywords?: string[];
};

export type ItemPageFamilyId = "blocs" | "illustrations" | "mascottes" | "3d" | "isometriques" | "sons" | "signes-du-fa" | "bots";

export type ItemPageFamily = {
  id: ItemPageFamilyId;
  /** The catalogue page. */
  base: string;
  /** The catalogue's name, in French (the sidebar label table translates it). */
  label: string;
  /** Sidebar group of the catalogue, for search breadcrumbs. */
  group: string;
  entries: () => ItemPageEntry[];
};

const once = <T,>(make: () => T): (() => T) => {
  let value: T | undefined;
  return () => (value ??= make());
};

export const ITEM_PAGE_FAMILIES: readonly ItemPageFamily[] = [
  {
    id: "blocs",
    base: "/blocs",
    label: "Blocs Dahomey",
    group: "Par source",
    entries: once(() =>
      BLOCKS.map((b) => ({ slug: b.slug, href: blockHref(b.slug), title: b.title, description: b.lead, group: BLOCK_FAMILY_LABELS[b.family] })),
    ),
  },
  {
    id: "illustrations",
    base: "/illustrations",
    label: "Illustrations libres",
    group: "Illustrations",
    entries: once(() =>
      ILLUSTRATIONS.map((e) => {
        const lib = LIBRARIES[e.lib];
        return {
          slug: fileOf(e),
          href: illustrationHref(fileOf(e)),
          title: e.title,
          description: `${ILLU_SUBJECT_LABELS[e.subject]} de ${lib.name}, dessin de ${lib.author} (${lib.licence}) : SVG, React, PNG ou ligne de commande.`,
          group: lib.name,
          keywords: e.tags,
        };
      }),
    ),
  },
  {
    id: "mascottes",
    base: "/mascottes",
    label: "Mascottes",
    group: "Avatars",
    entries: once(() =>
      MASCOTS.map((m) => ({
        slug: m.slug,
        href: mascotHref(m.slug),
        title: m.name,
        description: `${m.name}, ${m.species.toLowerCase()} : une mascotte vivante dessinée en temps réel par WebGL, en React ou en PNG.`,
        group: m.species,
      })),
    ),
  },
  {
    id: "3d",
    base: "/3d",
    label: "Objets 3D",
    group: "Illustrations",
    entries: once(() =>
      MODELS.map((m) => ({ slug: m.slug, href: modelHref(m.slug), title: m.title, description: m.description, group: FAMILY_LABELS[m.family], keywords: m.tags })),
    ),
  },
  {
    id: "isometriques",
    base: "/isometriques",
    label: "Isométriques",
    group: "Illustrations",
    entries: once(() =>
      FIGURES.map((f) => ({
        slug: f.slug,
        href: isoHref(f.slug),
        title: f.title,
        description: f.description,
        group: ISO_CATEGORY_LABELS[f.category],
        keywords: f.tags,
      })),
    ),
  },
  {
    id: "sons",
    base: "/sons",
    label: "Sons",
    group: "Son",
    // Generated data (pnpm sounds runs before every build and test run).
    entries: once(() => {
      const index = readSoundIndex();
      if (!index) return [];
      return index.sounds.map((s) => ({
        slug: s.slug,
        href: soundHref(s.slug),
        title: s.title,
        description: s.desc || `${s.title} : un son libre (CC0) à écouter, télécharger en MP3 ou installer avec useSound.`,
        group: index.categories[s.cat]?.fr ?? "",
        keywords: [s.en, s.fr].filter(Boolean),
      }));
    }),
  },
  {
    id: "signes-du-fa",
    base: "/signes-du-fa",
    label: "Signes du Fa",
    group: "Icônes et logos",
    entries: once(() =>
      SIGNS.map((s) => ({
        slug: faSlug(s.name),
        href: faHref(s.name),
        title: s.name,
        description: s.principal
          ? `${s.name}, signe principal du Fa (${s.right.yoruba} Meji en yoruba) : SVG, React ou ligne de commande.`
          : `${s.name}, signe dérivé du Fa : ${s.right.fon} à droite, ${s.left.fon} à gauche (${s.right.yoruba}-${s.left.yoruba} en yoruba).`,
        group: s.principal ? "Signes principaux" : `Signes dérivés de ${s.right.fon}`,
        keywords: [s.right.yoruba, s.left.yoruba, s.right.fon, s.left.fon],
      })),
    ),
  },
  {
    id: "bots",
    base: "/bots",
    label: "Bots",
    group: "Avatars",
    entries: once(() =>
      CURATED_BOTS.map((b) => ({
        slug: botSlug(b.seed),
        href: botHref(b.seed),
        title: b.seed,
        description: `${b.seed}, bot 3D pour un agent « ${b.role} » : corps ${KIND_LABELS[b.design.kind].toLowerCase()}, aux couleurs de ton thème, en React ou en PNG.`,
        group: b.role,
      })),
    ),
  },
];

export const itemPageFamily = (id: ItemPageFamilyId): ItemPageFamily => ITEM_PAGE_FAMILIES.find((f) => f.id === id)!;

/** Every item page path, French form. */
export const itemPagePaths = (): string[] => ITEM_PAGE_FAMILIES.flatMap((f) => f.entries().map((e) => e.href));

/** The params of a family's [slug] route. */
export const itemPageSlugs = (id: ItemPageFamilyId) => itemPageFamily(id).entries().map((e) => ({ slug: e.slug }));

export type ItemPageLink = { href: string; title: string };
const link = (e: ItemPageEntry): ItemPageLink => ({ href: e.href, title: e.title });

/** Panel list cap: a group of hundreds (sounds) shows the items around this one. */
const SIBLINGS = 40;

/**
 * What an item page shows around its item: the previous and next items of the catalogue,
 * up to 40 items of its group for the panel (this one among them) and up to `count`
 * neighbours of its group for « In the same family ». Plain data, for a client frame.
 */
export function itemPageNeighbours(id: ItemPageFamilyId, slug: string, count = 8) {
  const all = itemPageFamily(id).entries();
  const at = all.findIndex((e) => e.slug === slug);
  if (at < 0) return null;
  const entry = all[at];
  const same = all.filter((e) => e.group === entry.group);
  const own = same.findIndex((e) => e.slug === slug);
  const start = Math.max(0, Math.min(own - SIBLINGS / 2, same.length - SIBLINGS));
  // The items around this one in its group, nearest first, wrapping.
  const related: ItemPageEntry[] = [];
  const wanted = Math.min(count, same.length - 1);
  for (let step = 1; related.length < wanted; step++) {
    for (const e of [same[(own + step) % same.length], same[(own - step + same.length) % same.length]])
      if (e.slug !== slug && !related.includes(e) && related.length < wanted) related.push(e);
  }
  return {
    // Without its search words: the page sends this to the browser.
    entry: { slug: entry.slug, href: entry.href, title: entry.title, description: entry.description, group: entry.group },
    total: all.length,
    prev: link(all[(at - 1 + all.length) % all.length]),
    next: link(all[(at + 1) % all.length]),
    siblings: same.slice(start, start + SIBLINGS).map(link),
    groupSize: same.length,
    related: related.map(link),
  };
}

export type ItemPageNeighbours = NonNullable<ReturnType<typeof itemPageNeighbours>>;
