/**
 * Glassy UI, lib/merge-refs.ts, from Glassy UI (https://glassyui.com).
 * Copyright (c) 2026 Glassy UI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { Ref } from 'react';

export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T) => {
    for (const ref of refs) {
      if (!ref) continue;

      if ('current' in ref) {
        try {
          ref.current = node;
        } catch {
          // Read-only refs cannot be assigned.
        }
      } else {
        ref(node);
      }
    }
  };
}
