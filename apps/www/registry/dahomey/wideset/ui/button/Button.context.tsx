'use client';

/**
 * Button, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext } from 'react';

import type { ButtonContextValue } from './Button.types';

export const ButtonContext = createContext<ButtonContextValue | undefined>(undefined);

export const useButtonContext = () => {
  const context = useContext(ButtonContext);

  if (context === undefined) {
    throw new Error('useButtonContext must be used within a Button');
  }

  return context;
};
