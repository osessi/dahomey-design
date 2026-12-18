'use client';

/**
 * ListItem, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from '../../lib/utils';

import type { ListItemLabelProps } from './ListItem.types';

export const ListItemLabel = ({ children, className, ...props }: ListItemLabelProps) => (
  <div
    data-slot="list-item-label"
    className={cn('typography-label-sm min-w-0 flex-1 truncate', className)}
    {...props}
  >
    {children}
  </div>
);

ListItemLabel.displayName = 'ListItem.Label';
