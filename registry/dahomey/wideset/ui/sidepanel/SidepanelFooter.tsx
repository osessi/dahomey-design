'use client';

/**
 * Sidepanel, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import type { SidepanelFooterProps } from './Sidepanel.types';

const SidepanelFooter = React.forwardRef<HTMLDivElement, SidepanelFooterProps>(
  ({ className, divider = true, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="sidepanel-footer"
      className={cn(
        'gap-ws-5 p-ws-12 flex',
        divider && 'border-ws-static-base border-t',
        className,
      )}
      {...props}
    />
  ),
);
SidepanelFooter.displayName = 'Sidepanel.Footer';

export { SidepanelFooter };
