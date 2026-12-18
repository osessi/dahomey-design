'use client';

/**
 * AppShell, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';

import type { AppShellContextValue } from './AppShell.types';

/** Read without the hook by parts that also work outside a shell (`Sidebar`). */
export const AppShellContext = React.createContext<AppShellContextValue | undefined>(undefined);

export const useAppShellContext = () => {
  const context = React.useContext(AppShellContext);

  if (context === undefined) {
    throw new Error('useAppShellContext must be used within a <AppShell>');
  }

  return context;
};
