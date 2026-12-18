/**
 * FormField, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ReactNode } from 'react';

/** `0` is content; `null`, `undefined`, `false` and `''` are not. */
export const hasContent = (node: ReactNode) => node != null && node !== false && node !== '';
