/**
 * GooseUI, previews/kit/locale.ts, from GooseUI (https://gooseui.pro).
 * Copyright (c) 2024 GooseUI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The docs scenes were bilingual; Dahomey shows their English copy.
export type Locale = "en";
export type Dict<T> = Record<Locale, T>;
export function useLocale(): Locale {
  return "en";
}
