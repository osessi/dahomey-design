'use client';

/**
 * DropdownMenu, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext } from 'react';

import type { DropdownMenuPortalProps } from './DropdownMenu.types';

type DropdownMenuContextValue = {
  motion?: boolean;
};

export const DropdownMenuContext = createContext<DropdownMenuContextValue>({});

export const useDropdownMenuContext = () => useContext(DropdownMenuContext);

type DropdownMenuPortalContextValue = {
  container?: DropdownMenuPortalProps['container'];
  hasExplicitPortal: boolean;
};

export const DropdownMenuPortalContext = createContext<DropdownMenuPortalContextValue>({
  hasExplicitPortal: false,
});
