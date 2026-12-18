import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site/install";
import { LOCALE_INFO, LOCALES, localizedPath, type Locale } from "./locales";

/** hreflang alternates of a page (French path), with x-default on the French page. */
export function languageAlternates(path: string, locale: Locale): NonNullable<Metadata["alternates"]> {
  const languages: Record<string, string> = Object.fromEntries(LOCALES.map((l) => [LOCALE_INFO[l].tag, localizedPath(path, l)]));
  languages["x-default"] = path;
  return { canonical: localizedPath(path, locale), languages };
}

/** Title, description, Open Graph locale and hreflang links of a page in one language. */
export function pageMetadata(locale: Locale, path: string, { title, description }: { title?: string; description?: string }): Metadata {
  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    alternates: languageAlternates(path, locale),
    openGraph: {
      type: "website",
      siteName: "Dahomey Design",
      locale: LOCALE_INFO[locale].og,
      url: `${SITE_URL}${localizedPath(path, locale)}`,
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
    },
  };
}
