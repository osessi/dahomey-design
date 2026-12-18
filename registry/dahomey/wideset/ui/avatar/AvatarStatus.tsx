'use client';

/**
 * Avatar, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from '../../lib/utils';

import type { StatusProps } from './Avatar.types';
import { statusVariants } from './Avatar.variants';
import { useAvatarGroupContext } from './AvatarGroup.context';

const AvatarStatus = ({ status, size, className }: StatusProps) => {
  const context = useAvatarGroupContext();

  return (
    <div
      data-slot="avatar-status"
      className={cn(statusVariants({ size: size || context?.size, status, className }))}
    >
      <span className="sr-only">{status}</span>
    </div>
  );
};

AvatarStatus.displayName = 'Avatar.Status';

export { AvatarStatus };
