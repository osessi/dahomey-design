'use client';

/**
 * Avatar, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { cn } from '../../lib/utils';

import { getAvatarColor, initialsColorVariants } from './Avatar.colors';
import { getVisibleInitials } from './Avatar.logic';
import type { InitialsProps } from './Avatar.types';
import { avatarVariants } from './Avatar.variants';
import { useAvatarGroupContext } from './AvatarGroup.context';

const AvatarInitials = ({ initials, size, shape, status, color, className }: InitialsProps) => {
  const context = useAvatarGroupContext();
  const resolvedSize = size || context?.size;
  const shown = getVisibleInitials(initials, resolvedSize);

  // `Avatar.Group` resolves its own avatars together so it can keep them
  // distinct, and passes the result down; anything else derives its hue here.
  const resolved = color ?? context?.color ?? getAvatarColor(initials);

  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-initials"
      className={cn(
        avatarVariants({
          size: resolvedSize,
          shape: shape || context?.shape,
          hasStatus: !!status,
          grouped: context?.layout === 'row',
        }),
        initialsColorVariants({ color: resolved, className }),
      )}
    >
      {shown}
    </AvatarPrimitive.Fallback>
  );
};

AvatarInitials.displayName = 'Avatar.Initials';

export { AvatarInitials };
