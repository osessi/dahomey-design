'use client';

/**
 * Avatar, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { UserIcon } from "../../lib/icons";
import { cn } from '../../lib/utils';

import type { IconProps } from './Avatar.types';
import { avatarVariants } from './Avatar.variants';
import { useAvatarGroupContext } from './AvatarGroup.context';

const AvatarIcon = ({ size, shape, icon, className, status }: IconProps) => {
  const context = useAvatarGroupContext();

  return (
    <div
      data-slot="avatar-icon"
      // Decorative: the name comes from `aria-label` on the Avatar root.
      aria-hidden="true"
      className={cn(
        'flex items-center justify-center',
        avatarVariants({
          size: size || context?.size,
          shape: shape || context?.shape,
          hasStatus: !!status,
          grouped: context?.layout === 'row',
          className,
        }),
      )}
    >
      {icon || <UserIcon aria-hidden="true" focusable="false" className="fill-ws-static-base" />}
    </div>
  );
};

AvatarIcon.displayName = 'Avatar.Icon';

export { AvatarIcon };
