'use client';

/**
 * Tabs, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { forwardRef } from 'react';

import type { TabsLabelProps } from './Tabs.types';

const TabsLabel = forwardRef<HTMLSpanElement, TabsLabelProps>(({ children, ...props }, ref) => (
  <span ref={ref} data-slot="tabs-label" {...props}>
    {children}
  </span>
));

TabsLabel.displayName = 'Tabs.Label';

export { TabsLabel };
