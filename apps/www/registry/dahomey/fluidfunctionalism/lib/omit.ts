/**
 * Omit, from Fluid Functionalism (https://www.fluidfunctionalism.com).
 * Copyright (c) 2026 Micka Touillaud. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/**
 * A shallow copy of `object` without `keys`: the same own properties a
 * `{ key: _key, ...rest }` destructure keeps, without the unused binding.
 * Components use it to drop props before spreading the rest onto an
 * element (framer-motion's own onDrag/onAnimation* handlers, a primitive's
 * style, a prop the other flavor reads).
 */
export function omit<T extends object, K extends keyof T>(
  object: T,
  keys: readonly K[]
): Omit<T, K> {
  const rest = { ...object };
  for (const key of keys) delete rest[key];
  return rest;
}
