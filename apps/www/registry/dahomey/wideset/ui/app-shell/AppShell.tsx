'use client';

/**
 * AppShell, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import { AppShellContext } from './AppShell.context';
import type { AppShellProps, AppShellWithSubComponents } from './AppShell.types';
import { appShellVariants } from './AppShell.variants';
import { AppShellMain } from './AppShellMain';

const AppShell = React.forwardRef<HTMLDivElement, AppShellProps>(
  ({ direction = 'inset', className, children, ...props }, ref) => {
    const contextValue = React.useMemo(() => ({ direction }), [direction]);

    return (
      <AppShellContext.Provider value={contextValue}>
        <div
          ref={ref}
          data-slot="app-shell"
          data-direction={direction}
          className={cn(appShellVariants({ direction }), className)}
          {...props}
        >
          {children}
        </div>
      </AppShellContext.Provider>
    );
  },
) as AppShellWithSubComponents;

AppShell.displayName = 'AppShell';
AppShell.Main = AppShellMain;

export { AppShell };
