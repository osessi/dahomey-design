'use client';

/**
 * Tabs, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as RadixTabs from '@radix-ui/react-tabs';
import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

import { useTabsContext } from './Tabs.context';
import type { TabsItemProps } from './Tabs.types';
import { tabsItemMotionVariants, tabsItemVariants } from './Tabs.variants';

const TabsItem = forwardRef<HTMLButtonElement, TabsItemProps>(
  ({ className, children, disabled: propDisabled, ...props }, ref) => {
    const { type, size, disabled: contextDisabled, motion } = useTabsContext();
    const disabled = propDisabled || contextDisabled;

    return (
      <RadixTabs.Trigger
        ref={ref}
        className={cn(
          tabsItemVariants({ type, size }),
          tabsItemMotionVariants({ enabled: motion }),
          className,
        )}
        disabled={disabled}
        data-slot="tabs-item"
        {...props}
      >
        {children}
      </RadixTabs.Trigger>
    );
  },
);

TabsItem.displayName = 'Tabs.Item';

export { TabsItem };
