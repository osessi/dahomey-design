import { DEFAULT_LOCALE, type Locale } from "./locales";

/**
 * Item pages (thousands of them) are prerendered in French (and PRERENDERED languages) at build time; the other languages
 * render on their first visit and are then served from the cache. Next.js prerenders nothing for a
 * route when one language's list is empty, so the others keep a single page (the first item).
 * The language index pages, guides and catalogues are prerendered in every language.
 */
export function itemParams<T>(params: { locale?: string } | undefined, all: T[]): T[] {
  return PRERENDERED.has((params?.locale ?? DEFAULT_LOCALE) as Locale) ? all : all.slice(0, 1);
}

/**
 * Languages whose item pages are all prerendered: French, plus NEXT_PUBLIC_PRERENDER_LOCALES
 * (comma-separated) for a deployment that must serve every page ready-made (e.g. "en").
 */
const PRERENDERED = new Set<Locale>([
  DEFAULT_LOCALE,
  ...((process.env.NEXT_PUBLIC_PRERENDER_LOCALES?.split(",").map((l) => l.trim()) ?? []) as Locale[]),
]);
