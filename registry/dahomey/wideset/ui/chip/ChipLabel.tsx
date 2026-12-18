'use client';

/**
 * Chip, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

import { useChipContext } from './Chip.context';
import type { ChipLabelProps } from './Chip.types';
import { chipLabelVariants } from './Chip.variants';

const ChipLabel = forwardRef<HTMLSpanElement, ChipLabelProps>(({ className, ...props }, ref) => {
  useChipContext();

  return (
    <span
      ref={ref}
      className={cn(chipLabelVariants(), className)}
      data-slot="chip-label"
      {...props}
    />
  );
});

ChipLabel.displayName = 'Chip.Label';

export { ChipLabel };
