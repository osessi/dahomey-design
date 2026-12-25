'use client';

/**
 * Glass Tooltip, from Glassy UI (https://glassyui.com).
 * Copyright (c) 2026 Glassy UI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import clsx from 'clsx';
import { useContext } from 'react';
import { GlassPanel } from './glass-panel';
import { GlassPortalContext } from './glass-provider';

const radixSlotProps = { asChild: true };

export const GlassTooltipProvider = TooltipPrimitive.Provider;

export const GlassTooltip = TooltipPrimitive.Root;

export const GlassTooltipTrigger = TooltipPrimitive.Trigger;

export function GlassTooltipContent(
  props: React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>,
) {
  const { className, sideOffset = 6, ...rest } = props;

  return (
    <TooltipPrimitive.Portal container={useContext(GlassPortalContext) ?? undefined}>
      <TooltipPrimitive.Content sideOffset={sideOffset} {...rest} {...radixSlotProps}>
        <GlassPanel
          variant="card"
          elevation="raised"
          refraction="none"
          className={clsx('lg-tooltip-content', className)}
        >
          {props.children}
        </GlassPanel>
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}
