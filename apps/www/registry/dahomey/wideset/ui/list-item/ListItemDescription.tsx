'use client';

/**
 * ListItem, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from '../../lib/utils';

import { useListItemContext } from './ListItem.context';
import type { ListItemDescriptionProps } from './ListItem.types';
import { listItemDescriptionVariants } from './ListItem.variants';

export const ListItemDescription = ({
  children,
  className,
  ...props
}: ListItemDescriptionProps) => {
  const { variant, disabled } = useListItemContext();

  return (
    <div
      data-slot="list-item-description"
      className={cn(listItemDescriptionVariants({ variant, disabled: !!disabled }), className)}
      {...props}
    >
      {children}
    </div>
  );
};

ListItemDescription.displayName = 'ListItem.Description';
