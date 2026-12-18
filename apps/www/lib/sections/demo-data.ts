import { LOCALES } from "@/i18n/locales";
import { PRESETS } from "@/lib/theme/presets";
import { firstPartyEntries } from "@/lib/usage/first-party";
import { usageNav } from "@/lib/usage/server";
import { SECTIONS } from "@/lib/usage/taxonomy";

/**
 * What the marketing section demos show, read from the site itself on the server: the house
 * items (for the prompt's search), the real counts of the sidebar, the usage tree. Nothing typed
 * in by hand.
 */
export type SectionDemoData = {
  catalog: { title: string; lead: string; href: string; collection: string }[];
  universes: { id: string; label: string; count: number }[];
  houseRows: { id: string; label: string; icon: string; count: number }[];
  total: number;
  themes: number;
  locales: number;
  tree: { label: string; nodes: string[] }[];
};

export function sectionDemoData(): SectionDemoData {
  const nav = usageNav();
  const blocs = SECTIONS.find((s) => s.id === "blocs");
  return {
    catalog: firstPartyEntries().map((e) => ({ title: e.title, lead: e.lead.slice(0, 220), href: e.href, collection: e.collection })),
    universes: nav.universes.filter((u) => u.count > 0).map((u) => ({ id: u.id, label: u.label, count: u.count })),
    houseRows: nav.sources.rows.filter((r) => r.id.startsWith("dh-") && r.count > 0).map((r) => ({ id: r.id, label: r.label, icon: r.icon, count: r.count })),
    total: nav.total,
    themes: Object.keys(PRESETS).length,
    locales: LOCALES.length,
    tree: [
      { label: "Univers", nodes: nav.universes.map((u) => u.label) },
      { label: "Sections", nodes: nav.sections.map((s) => s.label) },
      { label: "Blocs", nodes: (blocs?.subs ?? []).map((s) => s.label) },
    ],
  };
}
