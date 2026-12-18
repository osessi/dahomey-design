'use client';

/**
 * Thumbnail, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

import type { ThumbnailImageProps } from './Thumbnail.types';

export const ThumbnailImage = forwardRef<HTMLImageElement, ThumbnailImageProps>(
  ({ src, alt, className, ...props }, ref) => (
    <img
      ref={ref}
      data-slot="thumbnail-image"
      src={src}
      alt={alt}
      className={cn('size-full object-cover', className)}
      {...props}
    />
  ),
);

ThumbnailImage.displayName = 'Thumbnail.Image';
