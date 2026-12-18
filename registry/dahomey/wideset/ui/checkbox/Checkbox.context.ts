'use client';

/**
 * Checkbox, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext } from 'react';

import type { CheckboxContextType } from './Checkbox.types';

export const CheckboxContext = createContext<CheckboxContextType | null>(null);

export const useCheckboxContext = () => {
  const context = useContext(CheckboxContext);

  if (context === null) {
    throw new Error('useCheckboxContext must be used within a Checkbox');
  }

  return context;
};
