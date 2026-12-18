/**
 * Moelleux, from Space UI avatars (https://www.spaceui.one/tools/avatars).
 * Copyright (c) 2026 Space UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

export const format = (value: number) => Math.round(value * 1000) / 1000

export function stableId(value: string) {
  let hash = 2166136261
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(36)
}


/** A size safe to use in markup or styles: a finite number, or a length like "64", "4rem", "50%". */
export const SAFE_SIZE_PATTERN = /^\d+(\.\d+)?(px|em|rem|%)?$/;
export function safeSize(size: unknown, fallback: number): number | string {
  if (typeof size === "number") return Number.isFinite(size) && size > 0 ? size : fallback;
  if (typeof size === "string" && SAFE_SIZE_PATTERN.test(size)) return size;
  return fallback;
}
/** A colour safe to use in markup: hex, or rgb()/hsl()/oklch() with plain numbers only. */
export const SAFE_COLOR_PATTERN = /^(#[\da-f]{3,4}|#[\da-f]{6}|#[\da-f]{8}|(rgb|rgba|hsl|hsla|oklch)\(\s*-?[\d.]+%?(\s*[,\s/]\s*-?[\d.]+%?(deg)?){2,3}\s*\))$/i;
export const isSafeColor = (value: unknown): value is string => typeof value === "string" && SAFE_COLOR_PATTERN.test(value.trim());

export function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]!)
}
