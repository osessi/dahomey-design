'use client';

/**
 * DropdownMenu, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { type ComponentRef, forwardRef, useContext } from 'react';
import { cn } from '../../lib/utils';
import { use } from "react";
import { PreviewFrame, PreviewMode, previewLayer } from "../../lib/preview";

import { DropdownMenuPortalContext, useDropdownMenuContext } from './DropdownMenu.context';
import type { DropdownMenuSubContentProps } from './DropdownMenu.types';
import {
  dropdownMenuCollisionPadding,
  dropdownMenuContentClassName,
  dropdownMenuContentMotionVariants,
} from './DropdownMenu.variants';

export const DropdownMenuSubContent = forwardRef<
  ComponentRef<typeof DropdownMenuPrimitive.SubContent>,
  DropdownMenuSubContentProps
>(({ className, collisionPadding = dropdownMenuCollisionPadding, ...props }, ref) => {
  const { motion } = useDropdownMenuContext();
  const { container, hasExplicitPortal } = useContext(DropdownMenuPortalContext);

  const content = (
    <DropdownMenuPortalContext.Provider value={{ container, hasExplicitPortal: false }}>
      <DropdownMenuPrimitive.SubContent {...(use(PreviewMode) ? previewLayer : {})}
        ref={ref}
        data-slot="dropdown-menu-sub-content"
        collisionPadding={collisionPadding}
        className={cn(
          dropdownMenuContentClassName,
          dropdownMenuContentMotionVariants({ enabled: motion }),
          className,
        )}
        {...props}
      />
    </DropdownMenuPortalContext.Provider>
  );

  return hasExplicitPortal ? (
    content
  ) : (
    <DropdownMenuPrimitive.Portal container={container ?? use(PreviewFrame) ?? undefined} forceMount={props.forceMount}>
      {content}
    </DropdownMenuPrimitive.Portal>
  );
});

DropdownMenuSubContent.displayName = 'DropdownMenu.SubContent';
