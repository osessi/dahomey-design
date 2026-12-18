'use client';

/**
 * SegmentedControl, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext } from 'react';

import type { SegmentedControlContextValue } from './SegmentedControl.types';

export const SegmentedControlContext = createContext<SegmentedControlContextValue | null>(null);

export const useSegmentedControlContext = () => {
  const context = useContext(SegmentedControlContext);

  if (!context) {
    throw new Error('useSegmentedControlContext must be used within a <SegmentedControl>');
  }

  return context;
};
