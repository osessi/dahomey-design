'use client';

/**
 * Sidepanel, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

const SidepanelActions = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="sidepanel-actions"
      className={cn('top-ws-12 right-ws-12 gap-ws-5 absolute flex items-center', className)}
      {...props}
    />
  ),
);
SidepanelActions.displayName = 'Sidepanel.Actions';

export { SidepanelActions };
