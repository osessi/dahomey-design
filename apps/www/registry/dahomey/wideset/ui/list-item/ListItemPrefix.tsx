'use client';

/**
 * ListItem, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from '../../lib/utils';

import type { ListItemPrefixProps } from './ListItem.types';

export const ListItemPrefix = ({ children, className, ...props }: ListItemPrefixProps) => (
  <div
    data-slot="list-item-prefix"
    className={cn('gap-ws-5 flex shrink-0 items-center', className)}
    {...props}
  >
    {children}
  </div>
);

ListItemPrefix.displayName = 'ListItem.Prefix';
