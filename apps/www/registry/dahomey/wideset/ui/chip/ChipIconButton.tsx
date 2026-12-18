'use client';

/**
 * Chip, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { XIcon } from "../../lib/icons";
import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

import { IconButton } from '../button/IconButton';
import { useChipContext } from './Chip.context';
import type { ChipIconButtonProps } from './Chip.types';
import { chipIconButtonVariants, chipMotionVariants } from './Chip.variants';

const ChipIconButton = forwardRef<HTMLButtonElement, ChipIconButtonProps>(
  ({ className, disabled, icon = XIcon, ...props }, ref) => {
    const { size, variant, style, disabled: chipDisabled, motion } = useChipContext();

    return (
      <IconButton
        ref={ref}
        icon={icon}
        preset="ghost"
        variant="secondary"
        size="xs"
        disabled={chipDisabled || disabled}
        defaultMotion={false}
        className={cn(
          chipIconButtonVariants({ size, variant, style }),
          chipMotionVariants({ enabled: motion }),
          className,
        )}
        data-slot="chip-icon-button"
        {...props}
      />
    );
  },
);

ChipIconButton.displayName = 'Chip.IconButton';

export { ChipIconButton };
