'use client';

/**
 * Sidepanel, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as SidepanelPrimitive from '@radix-ui/react-dialog';
import * as React from 'react';
import { cn } from '../../lib/utils';

const SidepanelDescription = React.forwardRef<
  React.ComponentRef<typeof SidepanelPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof SidepanelPrimitive.Description>
>(({ className, ...props }, ref) => (
  <SidepanelPrimitive.Description
    ref={ref}
    data-slot="sidepanel-description"
    className={cn('text-ws-static-subtle typography-body-lg mt-ws-3', className)}
    {...props}
  />
));

SidepanelDescription.displayName = 'Sidepanel.Description';

export { SidepanelDescription };
