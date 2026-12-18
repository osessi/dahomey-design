/**
 * 0nlyType, from 0nlyType (https://thedirectors.agency/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** Reconcile a highlighted axis before dereferencing data; -1 means no highlight. */
export function activeIndex(index: number, length: number, fallback = -1) {
  return Number.isInteger(index) && index >= 0 && index < length ? index : length > 0 ? fallback : -1
}
