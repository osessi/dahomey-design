'use client';

/**
 * Chip, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext } from 'react';

import type { ChipContextValue } from './Chip.types';

export const ChipContext = createContext<ChipContextValue | undefined>(undefined);

export const useChipContext = () => {
  const context = useContext(ChipContext);

  if (context === undefined) {
    throw new Error('useChipContext must be used within a Chip');
  }

  return context;
};
