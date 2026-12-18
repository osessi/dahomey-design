'use client';

/**
 * Tile, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import type { IconProps } from './Tile.types';

const TileIcon = React.forwardRef<HTMLDivElement, IconProps>(
  ({ className, icon: Icon, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('size-ws-11 flex items-center justify-center', className)}
      data-slot="tile-icon"
      {...props}
    >
      <Icon
        aria-hidden="true"
        focusable="false"
        className="text-ws-static-strong group-[.is-disabled]:text-ws-static-subtle size-ws-9"
      />
    </div>
  ),
);

TileIcon.displayName = 'Tile.Icon';

export { TileIcon };
