import TAXONOMY from "./taxonomy.json";

/*
 * The sidebar tree by usage: universes (the section switcher), sections (the headings) and
 * sub-sections (the rows). Every label lives in taxonomy.json under a stable id, the key the
 * translations use. Imported items are filed by scripts/import-registry/usage/, first-party
 * items by first-party.ts.
 */

export type UsageUniverse = { id: string; label: string; icon: string; /** False: left out of the « Tout » count. */ installable?: boolean };
export type UsageSub = { id: string; label: string; icon: string; slug: string; /** A library page instead of a generated one. */ href?: string };
export type UsageSection = { id: string; universe: string; label: string; slug: string; subs: UsageSub[] };

export const UNIVERSES = TAXONOMY.universes as UsageUniverse[];
export const SECTIONS = TAXONOMY.sections as UsageSection[];
/** The « Par source » switcher option. */
export const SOURCES_GROUP = TAXONOMY.sources as { id: string; label: string; icon: string };

/** Every sub-section with its section. */
export const SUBS = SECTIONS.flatMap((section) => section.subs.map((sub) => ({ ...sub, section })));
export const subById = (id: string) => SUBS.find((s) => s.id === id);

/** The generated page of a sub-section: /catalogue/<section>/<sub>. */
export const usageHref = (section: Pick<UsageSection, "slug">, sub: Pick<UsageSub, "slug">) => `/catalogue/${section.slug}/${sub.slug}`;

/** Where a sub-section's row leads: its library page, or its generated page. */
export const subHref = (sub: UsageSub & { section: UsageSection }) => sub.href ?? usageHref(sub.section, sub);
