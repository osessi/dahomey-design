'use client';

/**
 * TextInput, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext } from 'react';

import type { TextInputContextValue } from './TextInput.types';

export const TextInputContext = createContext<TextInputContextValue | undefined>(undefined);

export const useTextInputContext = () => {
  const context = useContext(TextInputContext);

  if (context === undefined) {
    throw new Error('useTextInputContext must be used within a <TextInput>');
  }

  return context;
};
