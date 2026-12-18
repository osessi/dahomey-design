'use client';

/**
 * SystemAlert, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext } from 'react';

import type { SystemAlertContextValue } from './SystemAlert.types';

export const SystemAlertContext = createContext<SystemAlertContextValue | undefined>(undefined);

export const useSystemAlertContext = () => {
  const context = useContext(SystemAlertContext);

  if (context === undefined) {
    throw new Error('useSystemAlertContext must be used within a SystemAlert');
  }

  return context;
};
