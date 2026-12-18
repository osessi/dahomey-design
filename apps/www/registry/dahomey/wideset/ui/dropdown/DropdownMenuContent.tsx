'use client';

/**
 * DropdownMenu, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { type ComponentRef, forwardRef, type PointerEvent, useContext, useRef } from 'react';
import { cn } from '../../lib/utils';
import { use } from "react";
import { PreviewFrame, PreviewMode, previewLayer } from "../../lib/preview";

import { useDefaultMotion } from '../../lib/motion/MotionProvider';
import { DropdownMenuContext, DropdownMenuPortalContext } from './DropdownMenu.context';
import type { DropdownMenuContentProps } from './DropdownMenu.types';
import {
  dropdownMenuCollisionPadding,
  dropdownMenuContentClassName,
  dropdownMenuContentMotionVariants,
} from './DropdownMenu.variants';

export const DropdownMenuContent = forwardRef<
  ComponentRef<typeof DropdownMenuPrimitive.Content>,
  DropdownMenuContentProps
>(
  (
    {
      className,
      sideOffset = 4,
      collisionPadding = dropdownMenuCollisionPadding,
      onCloseAutoFocus,
      onPointerDown,
      portalContainer,
      defaultMotion,
      ...props
    },
    ref,
  ) => {
    const motion = useDefaultMotion(defaultMotion);
    const { container, hasExplicitPortal } = useContext(DropdownMenuPortalContext);
    const panelContainer = hasExplicitPortal ? container : portalContainer;
    // Prevent focus return to trigger after closing with mouse click, to not show the outline on the trigger
    const lastPointerTime = useRef(0);

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
      lastPointerTime.current = Date.now();
      onPointerDown?.(event);
    };

    const handleCloseAutoFocus = (event: Event) => {
      if (Date.now() - lastPointerTime.current < 300) {
        event.preventDefault();
      }

      onCloseAutoFocus?.(event);
    };

    const content = (
      // Descendants get the container. Each panel still gets its own portal.
      <DropdownMenuPortalContext.Provider
        value={{ container: panelContainer, hasExplicitPortal: false }}
      >
        <DropdownMenuPrimitive.Content {...(use(PreviewMode) ? previewLayer : {})}
          ref={ref}
          data-slot="dropdown-menu-content"
          sideOffset={sideOffset}
          collisionPadding={collisionPadding}
          onCloseAutoFocus={handleCloseAutoFocus}
          onPointerDown={handlePointerDown}
          className={cn(
            dropdownMenuContentClassName,
            dropdownMenuContentMotionVariants({ enabled: motion }),
            className,
          )}
          {...props}
        />
      </DropdownMenuPortalContext.Provider>
    );

    // Portals to document.body by default, like Select.Content: rendered in place the menu is
    // clipped by a Modal / Sidepanel and trapped in their stacking context, below z-ws-popout.
    // Inside DropdownMenu.Portal it renders into that one, so the wrapper's container and
    // forceMount win. The Portal gates mounting on its own forceMount, so Content forceMount
    // must reach it too.
    return (
      <DropdownMenuContext.Provider value={{ motion }}>
        {hasExplicitPortal ? (
          content
        ) : (
          <DropdownMenuPrimitive.Portal container={panelContainer ?? use(PreviewFrame) ?? undefined}
            forceMount={props.forceMount}
          >
            {content}
          </DropdownMenuPrimitive.Portal>
        )}
      </DropdownMenuContext.Provider>
    );
  },
);

DropdownMenuContent.displayName = 'DropdownMenu.Content';
