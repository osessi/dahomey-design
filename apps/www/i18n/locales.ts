/**
 * The site's languages. French is the default and keeps its unprefixed URLs;
 * every other language lives under /<code>/… (see i18n/routing.ts).
 */
export const ALL_LOCALES = ["fr", "en", "es", "pt", "de", "it", "ar", "zh", "ja", "hi", "sw", "yo", "ha", "fon"] as const;

export type Locale = (typeof ALL_LOCALES)[number];

/**
 * The languages the site publishes. NEXT_PUBLIC_SITE_LOCALES (comma-separated, read at build time)
 * narrows the list for a deployment, e.g. "fr,en" on the free hosting plan; unset, every language is on.
 * The other languages keep their messages and come back by widening the list.
 */
const PUBLISHED = process.env.NEXT_PUBLIC_SITE_LOCALES?.split(",").map((l) => l.trim());
export const LOCALES: readonly Locale[] = PUBLISHED?.length ? ALL_LOCALES.filter((l) => PUBLISHED.includes(l)) : ALL_LOCALES;

export const DEFAULT_LOCALE: Locale = "fr";

type LocaleInfo = {
  /** The language's own name, as its speakers write it. */
  name: string;
  /** BCP 47 tag for <html lang> and hreflang. */
  tag: string;
  /** Open Graph locale. */
  og: string;
  dir: "ltr" | "rtl";
};

export const LOCALE_INFO: Record<Locale, LocaleInfo> = {
  fr: { name: "Français", tag: "fr", og: "fr_FR", dir: "ltr" },
  en: { name: "English", tag: "en", og: "en_US", dir: "ltr" },
  es: { name: "Español", tag: "es", og: "es_ES", dir: "ltr" },
  pt: { name: "Português", tag: "pt", og: "pt_BR", dir: "ltr" },
  de: { name: "Deutsch", tag: "de", og: "de_DE", dir: "ltr" },
  it: { name: "Italiano", tag: "it", og: "it_IT", dir: "ltr" },
  ar: { name: "العربية", tag: "ar", og: "ar_AR", dir: "rtl" },
  zh: { name: "中文", tag: "zh-Hans", og: "zh_CN", dir: "ltr" },
  ja: { name: "日本語", tag: "ja", og: "ja_JP", dir: "ltr" },
  hi: { name: "हिन्दी", tag: "hi", og: "hi_IN", dir: "ltr" },
  sw: { name: "Kiswahili", tag: "sw", og: "sw_KE", dir: "ltr" },
  yo: { name: "Yorùbá", tag: "yo", og: "yo_NG", dir: "ltr" },
  ha: { name: "Hausa", tag: "ha", og: "ha_NG", dir: "ltr" },
  fon: { name: "Fɔngbè", tag: "fon", og: "fon_BJ", dir: "ltr" },
};

export function isLocale(value: string | undefined): value is Locale {
  return (LOCALES as readonly string[]).includes(value ?? "");
}

/** The public path of `path` (always starting with /, French form) in `locale`. */
export function localizedPath(path: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** Strips a leading /<locale> from a public path; French paths come back unchanged. */
export function stripLocale(pathname: string): { locale: Locale; path: string } {
  const [, first, ...rest] = pathname.split("/");
  if (first !== DEFAULT_LOCALE && isLocale(first)) return { locale: first, path: `/${rest.join("/")}` };
  return { locale: DEFAULT_LOCALE, path: pathname || "/" };
}

/** The locale to give Intl formatters: the language's own when the runtime knows it, else French. */
export function intlLocale(locale: Locale): string {
  const tag = LOCALE_INFO[locale].tag;
  try {
    return Intl.DateTimeFormat.supportedLocalesOf([tag]).length > 0 ? tag : "fr";
  } catch {
    return "fr";
  }
}
