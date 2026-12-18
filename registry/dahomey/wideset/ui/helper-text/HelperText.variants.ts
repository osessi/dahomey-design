/**
 * HelperText, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cva } from 'class-variance-authority';

// Figma gives Helper Text a Gap/3 padding above and below; components that use it space around it.
export const helperTextVariants = cva('typography-body-sm gap-ws-3 py-ws-3 flex items-center', {
  variants: {
    state: {
      default: 'text-ws-static-subtle',
      error: 'text-ws-semantic-negative',
      warning: 'text-ws-semantic-notice',
      success: 'text-ws-semantic-positive',
    },
  },
  defaultVariants: {
    state: 'default',
  },
});

export const helperTextIconVariants = cva('h-ws-control-sm w-ws-control-sm', {
  variants: {
    state: {
      error: 'text-ws-semantic-negative',
      warning: 'text-ws-semantic-notice',
      success: 'text-ws-semantic-positive',
    },
  },
});
