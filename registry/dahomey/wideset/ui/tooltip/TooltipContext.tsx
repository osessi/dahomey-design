'use client';

/**
 * Tooltip, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';

import type { TooltipSize, TooltipVariant } from './Tooltip.types';

export const TooltipContext = React.createContext<{
  variant: TooltipVariant;
  size: TooltipSize;
  arrow: boolean;
  motion?: boolean;
}>({
  variant: 'default',
  size: 'md',
  arrow: true,
});

/** True inside `Tooltip.Portal`: `Tooltip.Content` then renders into it instead of its own portal. */
export const TooltipPortalContext = React.createContext(false);
