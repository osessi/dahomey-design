'use client';

/**
 * RadioButton, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext } from 'react';

import type { RadioButtonContextType } from './RadioButton.types';

export const RadioButtonContext = createContext<RadioButtonContextType | undefined>(undefined);

export const useRadioButtonContext = () => {
  const context = useContext(RadioButtonContext);

  if (context === undefined) {
    throw new Error('useRadioButtonContext must be used within a RadioButton');
  }

  return context;
};
