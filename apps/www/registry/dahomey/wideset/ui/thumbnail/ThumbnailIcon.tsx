'use client';

/**
 * Thumbnail, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

import type { ThumbnailIconProps } from './Thumbnail.types';
import { thumbnailIconVariants } from './Thumbnail.variants';
import { useThumbnailContext } from './ThumbnailContext';

export const ThumbnailIcon = forwardRef<SVGSVGElement, ThumbnailIconProps>(
  ({ size, icon: Icon, className, ...props }, ref) => {
    const context = useThumbnailContext();

    return (
      <Icon
        ref={ref}
        data-slot="thumbnail-icon"
        aria-hidden="true"
        focusable="false"
        className={cn(thumbnailIconVariants({ size: size || context?.size || 'md' }), className)}
        {...props}
      />
    );
  },
);

ThumbnailIcon.displayName = 'Thumbnail.Icon';
