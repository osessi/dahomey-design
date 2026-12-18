'use client';

/**
 * Tabs, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as RadixTabs from '@radix-ui/react-tabs';
import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

import { useDefaultMotion } from '../../lib/motion/MotionProvider';
import { TabsContext } from './Tabs.context';
import type { TabsProps, TabsWithSubComponents } from './Tabs.types';
import { tabsVariants } from './Tabs.variants';
import { TabsContent } from './TabsContent';
import { TabsCount } from './TabsCount';
import { TabsIcon } from './TabsIcon';
import { TabsItem } from './TabsItem';
import { TabsLabel } from './TabsLabel';
import { TabsList } from './TabsList';

const Tabs = forwardRef<HTMLDivElement, TabsProps>(
  ({ children, size, type, divider = true, className, disabled, defaultMotion, ...props }, ref) => {
    const motion = useDefaultMotion(defaultMotion);

    return (
      <TabsContext.Provider value={{ size, type, divider, disabled, motion }}>
        <RadixTabs.Root
          ref={ref}
          data-slot="tabs"
          className={cn(tabsVariants({ size, type }), className)}
          {...props}
        >
          {children}
        </RadixTabs.Root>
      </TabsContext.Provider>
    );
  },
) as TabsWithSubComponents;

Tabs.displayName = 'Tabs';
Tabs.Icon = TabsIcon;
Tabs.Label = TabsLabel;
Tabs.Count = TabsCount;
Tabs.List = TabsList;
Tabs.Item = TabsItem;
Tabs.Content = TabsContent;

export { Tabs };
