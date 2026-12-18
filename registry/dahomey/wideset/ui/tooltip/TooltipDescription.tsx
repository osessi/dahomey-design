'use client';

/**
 * Tooltip, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import type { TooltipDescriptionProps } from './Tooltip.types';
import { tooltipDescriptionVariants } from './Tooltip.variants';
import { TooltipContext } from './TooltipContext';

export const TooltipDescription = React.forwardRef<HTMLParagraphElement, TooltipDescriptionProps>(
  ({ className, ...props }, ref) => {
    const { variant, size } = React.useContext(TooltipContext);

    return (
      <p
        ref={ref}
        data-slot="tooltip-description"
        className={cn(tooltipDescriptionVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);

TooltipDescription.displayName = 'Tooltip.Description';
