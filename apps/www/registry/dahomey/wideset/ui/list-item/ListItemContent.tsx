'use client';

/**
 * ListItem, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from '../../lib/utils';

import type { ListItemContentProps } from './ListItem.types';

export const ListItemContent = ({ children, className, ...props }: ListItemContentProps) => (
  <div
    data-slot="list-item-content"
    className={cn('mr-auto flex flex-col truncate', className)}
    {...props}
  >
    {children}
  </div>
);

ListItemContent.displayName = 'ListItem.Content';
