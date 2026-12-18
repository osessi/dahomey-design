'use client';

/**
 * ListItem, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from '../../lib/utils';

import type { ListItemSuffixProps } from './ListItem.types';

export const ListItemSuffix = ({ children, className, ...props }: ListItemSuffixProps) => (
  <div
    data-slot="list-item-suffix"
    className={cn('gap-ws-5 flex shrink-0 items-center', className)}
    {...props}
  >
    {children}
  </div>
);

ListItemSuffix.displayName = 'ListItem.Suffix';
