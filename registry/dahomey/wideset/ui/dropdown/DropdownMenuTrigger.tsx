'use client';

/**
 * DropdownMenu, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { type ComponentRef, forwardRef } from 'react';
import { cn } from '../../lib/utils';

import type { DropdownMenuTriggerProps } from './DropdownMenu.types';
import { dropdownMenuTriggerVariants } from './DropdownMenu.variants';

export const DropdownMenuTrigger = forwardRef<
  ComponentRef<typeof DropdownMenuPrimitive.Trigger>,
  DropdownMenuTriggerProps
>(({ className, asChild, ...props }, ref) => (
  <DropdownMenuPrimitive.Trigger
    ref={ref}
    data-slot="dropdown-menu-trigger"
    className={cn(dropdownMenuTriggerVariants({ focusOutline: !asChild }), className)}
    {...{ asChild: asChild }}
    {...props}
  />
));

DropdownMenuTrigger.displayName = 'DropdownMenu.Trigger';
