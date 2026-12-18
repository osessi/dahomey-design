'use client';

/**
 * ProgressBar, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext } from 'react';

import type { ProgressBarContextValue } from './ProgressBar.types';

export const ProgressBarContext = createContext<ProgressBarContextValue | undefined>(undefined);

export const useProgressBarContext = () => {
  const context = useContext(ProgressBarContext);

  if (!context) {
    throw new Error('useProgressBarContext must be used within a <ProgressBar>');
  }

  return context;
};
