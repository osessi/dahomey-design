import type { UsageNav } from "@/lib/usage/server";
import { PRESET_IDS } from "@/lib/theme/presets";

/** The home page's chapters: the chapter rail and the footer's section switch link to them. */
export const HOME_CHAPTERS = ["top", "catalogue", "signatures", "composants", "themes", "pro"] as const;

/** A universe of the library as the bar, the footer and the home page link it. */
export type ChromeUniverse = { id: string; label: string; icon: string; href: string; count: number };

/** What the site's bar and footer need, computed once on the server from the usage tree. */
export type ChromeData = {
  /** Installable items (every universe but the resources). */
  total: number;
  /** The first sub-section of the catalogue: where « Catalogue » leads. */
  catalogueHref: string;
  universes: ChromeUniverse[];
  themes: number;
};

export function chromeData(nav: UsageNav): ChromeData {
  const catalogueHref = nav.sections[0]?.subs[0]?.href ?? "/docs";
  return {
    total: nav.total,
    catalogueHref,
    themes: PRESET_IDS.length,
    universes: nav.universes.map((u) => ({
      id: u.id,
      label: u.label,
      icon: u.icon,
      count: u.count,
      href: nav.sections.find((s) => s.universe === u.id)?.subs[0]?.href ?? catalogueHref,
    })),
  };
}
