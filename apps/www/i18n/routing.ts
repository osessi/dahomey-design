import { defineRouting } from "next-intl/routing";
import { DEFAULT_LOCALE, LOCALES } from "./locales";

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  // French URLs stay as they are; other languages get a /<code> prefix.
  localePrefix: "as-needed",
  // The URL alone decides the language: no redirect from the browser's language, no cookie.
  localeDetection: false,
  localeCookie: false,
});
