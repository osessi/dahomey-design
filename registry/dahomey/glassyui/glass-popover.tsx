'use client';

/**
 * Glass Popover, from Glassy UI (https://glassyui.com).
 * Copyright (c) 2026 Glassy UI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as PopoverPrimitive from '@radix-ui/react-popover';
import clsx from 'clsx';
import { useContext } from 'react';
import { GlassPanel } from './glass-panel';
import { GlassPortalContext } from './glass-provider';

const radixSlotProps = { asChild: true };

export const GlassPopover = PopoverPrimitive.Root;

export const GlassPopoverTrigger = PopoverPrimitive.Trigger;

export const GlassPopoverAnchor = PopoverPrimitive.Anchor;

export type GlassPopoverContentProps = React.ComponentPropsWithoutRef<
  typeof PopoverPrimitive.Content
> & {
  /** How thick the glass is, as a multiple of regular. See GlassSurface. */
  thickness?: number;
};

export function GlassPopoverContent(props: GlassPopoverContentProps) {
  const { className, sideOffset = 12, ...rest } = props;

  return (
    <PopoverPrimitive.Portal container={useContext(GlassPortalContext) ?? undefined}>
      <PopoverPrimitive.Content sideOffset={sideOffset} {...rest} {...radixSlotProps}>
        <GlassPanel
          lens
          preset="prominent"
          variant="card"
          elevation="raised"
          refraction="none"
          className={clsx('lg-popover-content', className)}
        >
          {props.children}
        </GlassPanel>
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}
