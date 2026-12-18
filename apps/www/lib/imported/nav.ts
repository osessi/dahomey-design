import CATALOG from "./catalog.json";
import { importedHref } from "./href";
import type { ImportedSource } from "./types";
import { SUBS, usageHref } from "@/lib/usage/taxonomy";

const SOURCES = CATALOG as ImportedSource[];

/** The breadcrumb of an imported collection's pages (« Par source », then its title), or of a usage page (its section, then its sub-section). */
export function importedCrumbs(path: string): string[] | null {
  const source = SOURCES.find((s) => path === importedHref(s.route) || path.startsWith(`${importedHref(s.route)}/`));
  if (source) return ["Par source", source.title];
  const sub = SUBS.find((s) => !s.href && path === usageHref(s.section, s));
  return sub ? [sub.section.label, sub.label] : null;
}
