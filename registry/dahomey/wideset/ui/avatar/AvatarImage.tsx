'use client';

/**
 * Avatar, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { UserIcon } from "../../lib/icons";
import { cn } from '../../lib/utils';

import { getVisibleInitials } from './Avatar.logic';
import type { ImageProps } from './Avatar.types';
import { avatarVariants } from './Avatar.variants';
import { useAvatarGroupContext } from './AvatarGroup.context';

const AvatarImage = ({
  src,
  alt,
  size,
  shape,
  status,
  initials,
  fallback,
  className,
}: ImageProps) => {
  const context = useAvatarGroupContext();

  const FallbackComponent = () =>
    fallback ||
    (initials && getVisibleInitials(initials, size || context?.size)) || (
      <UserIcon aria-hidden="true" focusable="false" className="fill-ws-static-base" />
    );

  return (
    <>
      <AvatarPrimitive.Image
        data-slot="avatar-image"
        src={src}
        alt={alt}
        className={cn(
          avatarVariants({
            size: size || context?.size,
            shape: shape || context?.shape,
            hasStatus: !!status,
            grouped: context?.layout === 'row',
            className,
          }),
        )}
      />
      <AvatarPrimitive.Fallback
        data-slot="avatar-fallback"
        className={cn(
          avatarVariants({
            size: size || context?.size,
            shape: shape || context?.shape,
            hasStatus: !!status,
            grouped: context?.layout === 'row',
            className,
          }),
        )}
      >
        <FallbackComponent />
      </AvatarPrimitive.Fallback>
    </>
  );
};

AvatarImage.displayName = 'Avatar.Image';

export { AvatarImage };
