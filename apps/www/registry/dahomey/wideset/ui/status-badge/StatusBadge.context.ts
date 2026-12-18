'use client';

/**
 * StatusBadge, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext } from 'react';

import type { StatusBadgeContextType } from './StatusBadge.types';

export const StatusBadgeContext = createContext<StatusBadgeContextType | undefined>(undefined);

export const useStatusBadgeContext = () => {
  const context = useContext(StatusBadgeContext);
  if (context === undefined) {
    throw new Error('useStatusBadgeContext must be used within a <StatusBadge>');
  }
  return context;
};
