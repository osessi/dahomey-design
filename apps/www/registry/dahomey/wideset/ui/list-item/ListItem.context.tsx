'use client';

/**
 * ListItem, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { VariantProps } from 'class-variance-authority';
import { createContext, useContext } from 'react';

import type { listItemVariants } from './ListItem.variants';

export type ListItemContextValue = {
  variant: VariantProps<typeof listItemVariants>['variant'];
  disabled?: boolean;
};

export const ListItemContext = createContext<ListItemContextValue | undefined>(undefined);

export const useListItemContext = () => {
  const context = useContext(ListItemContext);

  if (context === undefined) {
    throw new Error('useListItemContext must be used within a ListItem');
  }

  return context;
};
