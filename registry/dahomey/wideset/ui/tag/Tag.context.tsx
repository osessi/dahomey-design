'use client';

/**
 * Tag, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext } from 'react';

import type { TagContextValue } from './Tag.types';

export const TagContext = createContext<TagContextValue | undefined>(undefined);

export const useTagContext = () => {
  const context = useContext(TagContext);

  if (context === undefined) {
    throw new Error('useTagContext must be used within a Tag');
  }

  return context;
};
