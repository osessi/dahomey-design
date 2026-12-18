'use client';

/**
 * DropdownMenu, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { ChevronRightIcon } from "../../lib/icons";
import { type ComponentRef, forwardRef } from 'react';
import { cn } from '../../lib/utils';

import { ListItem } from '../list-item/ListItem';
import { useDropdownMenuContext } from './DropdownMenu.context';
import type { DropdownMenuSubTriggerProps } from './DropdownMenu.types';
import {
  dropdownMenuSubTriggerIconClassName,
  dropdownMenuSubTriggerSuffixClassName,
  dropdownMenuSubTriggerVariants,
} from './DropdownMenu.variants';

export const DropdownMenuSubTrigger = forwardRef<
  ComponentRef<typeof DropdownMenuPrimitive.SubTrigger>,
  DropdownMenuSubTriggerProps
>(({ asChild, className, children, ...props }, ref) => {
  const { motion } = useDropdownMenuContext();

  return (
    <DropdownMenuPrimitive.SubTrigger
      ref={ref}
      data-slot="dropdown-menu-sub-trigger"
      className={cn(dropdownMenuSubTriggerVariants({ defaultRow: !asChild }), className)}
      {...props}
      {...{ asChild: true }}
    >
      {asChild ? (
        children
      ) : (
        <ListItem defaultMotion={motion}>
          {children}
          <ListItem.Suffix className={dropdownMenuSubTriggerSuffixClassName}>
            <ChevronRightIcon
              aria-hidden="true"
              focusable="false"
              className={dropdownMenuSubTriggerIconClassName}
            />
          </ListItem.Suffix>
        </ListItem>
      )}
    </DropdownMenuPrimitive.SubTrigger>
  );
});

DropdownMenuSubTrigger.displayName = 'DropdownMenu.SubTrigger';
