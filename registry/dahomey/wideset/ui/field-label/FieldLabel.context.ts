'use client';

/**
 * FieldLabel, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext } from 'react';

import type { FieldLabelContextValue } from './FieldLabel.types';

export const FieldLabelContext = createContext<FieldLabelContextValue | undefined>(undefined);

export const useFieldLabelContext = () => {
  const context = useContext(FieldLabelContext);
  if (!context) throw new Error('useFieldLabelContext must be used within a <FieldLabel>');
  return context;
};
