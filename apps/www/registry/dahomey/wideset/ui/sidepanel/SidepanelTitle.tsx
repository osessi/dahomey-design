'use client';

/**
 * Sidepanel, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as SidepanelPrimitive from '@radix-ui/react-dialog';
import * as React from 'react';
import { cn } from '../../lib/utils';

const SidepanelTitle = React.forwardRef<
  React.ComponentRef<typeof SidepanelPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof SidepanelPrimitive.Title>
>(({ className, ...props }, ref) => (
  <SidepanelPrimitive.Title
    ref={ref}
    data-slot="sidepanel-title"
    className={cn('text-ws-static-strong typography-subtitle-md', className)}
    {...props}
  />
));

SidepanelTitle.displayName = 'Sidepanel.Title';

export { SidepanelTitle };
