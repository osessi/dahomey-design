/**
 * 0nlyType, from 0nlyType (https://thedirectors.agency/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** Marginalia hangs at inline-end, which is the physical left in RTL. */
export function marginaliaUnder(rect: Pick<DOMRect, "left" | "right">, width: number, direction: string) {
  return (direction === "rtl" ? rect.left : width - rect.right) < 220
}
