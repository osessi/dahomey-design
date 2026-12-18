'use client';

/**
 * Tooltip, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { use } from "react";
import { PreviewFrame } from "../../lib/preview";

import type { TooltipPortalProps } from './Tooltip.types';
import { TooltipPortalContext } from './TooltipContext';

// Tooltip.Content portals itself, so this wrapper is optional. When it is used, its `container`
// and `forceMount` must win: Content sees the flag and skips its own Portal.
export const TooltipPortal = (props: TooltipPortalProps) => (
  <TooltipPortalContext.Provider value>
    <TooltipPrimitive.Portal container={use(PreviewFrame) ?? undefined} {...props} />
  </TooltipPortalContext.Provider>
);

TooltipPortal.displayName = 'Tooltip.Portal';
