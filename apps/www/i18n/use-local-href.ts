"use client";

import { useLocale } from "next-intl";
import { useCallback } from "react";
import { localizedPath, type Locale } from "./locales";

/** For plain <a> links: a site path (/pro) gets the current language's prefix; anchors and other sites stay as they are. */
export function useLocalHref(): (href: string) => string {
  const locale = useLocale() as Locale;
  return useCallback((href: string) => (href.startsWith("/") && !href.startsWith("//") ? localizedPath(href, locale) : href), [locale]);
}
