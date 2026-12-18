'use client';

/**
 * Sidepanel, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import type { SidepanelHeaderProps } from './Sidepanel.types';

const SidepanelHeader = React.forwardRef<HTMLDivElement, SidepanelHeaderProps>(
  ({ className, divider = true, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="sidepanel-header"
      className={cn(
        'p-ws-12 flex flex-col',
        divider && 'border-ws-static-base border-b',
        className,
      )}
      {...props}
    />
  ),
);
SidepanelHeader.displayName = 'Sidepanel.Header';

export { SidepanelHeader };
