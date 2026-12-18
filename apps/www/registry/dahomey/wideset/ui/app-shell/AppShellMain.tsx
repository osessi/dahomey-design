'use client';

/**
 * AppShell, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import { useAppShellContext } from './AppShell.context';
import type { AppShellMainProps } from './AppShell.types';
import { appShellMainVariants } from './AppShell.variants';

const AppShellMain = React.forwardRef<HTMLElement, AppShellMainProps>(
  ({ className, ...props }, ref) => {
    const { direction } = useAppShellContext();

    return (
      <section
        ref={ref}
        data-slot="app-shell-main"
        className={cn(appShellMainVariants({ direction }), className)}
        {...props}
      />
    );
  },
);

AppShellMain.displayName = 'AppShell.Main';

export { AppShellMain };
