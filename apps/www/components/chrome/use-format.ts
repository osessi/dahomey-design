"use client";

import { useLocale } from "next-intl";
import { useCallback } from "react";
import { intlLocale, type Locale } from "@/i18n/locales";

/** Numbers and dates in the page's language (French grouping for French, and so on). */
export function useFormat() {
  const tag = intlLocale(useLocale() as Locale);
  const number = useCallback((n: number) => n.toLocaleString(tag), [tag]);
  const date = useCallback((d: Date) => d.toLocaleDateString(tag, { day: "numeric", month: "long", year: "numeric" }), [tag]);
  return { tag, number, date };
}

/** A section of the home page, from anywhere: `/#themes`, `/en#themes`. */
export function homeAnchor(local: (href: string) => string, id: string): string {
  return `${local("/")}#${id}`;
}
