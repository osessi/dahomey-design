'use client';

/**
 * Tile, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import type { TitleProps } from './Tile.types';

const TileTitle = React.forwardRef<HTMLParagraphElement, TitleProps>(
  ({ children, className, ...props }, ref) => (
    <p
      ref={ref}
      data-slot="tile-title"
      {...props}
      className={cn(
        'text-ws-static-strong typography-label-strong-sm group-[.is-disabled]:text-ws-static-subtle',
        className,
      )}
    >
      {children}
    </p>
  ),
);

TileTitle.displayName = 'Tile.Title';

export { TileTitle };
