'use client';

/**
 * Tabs, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as RadixTabs from '@radix-ui/react-tabs';
import { forwardRef } from 'react';

import type { TabsContentProps } from './Tabs.types';

const TabsContent = forwardRef<HTMLDivElement, TabsContentProps>((props, ref) => (
  <RadixTabs.Content ref={ref} data-slot="tabs-content" {...props} />
));

TabsContent.displayName = 'Tabs.Content';

export { TabsContent };
