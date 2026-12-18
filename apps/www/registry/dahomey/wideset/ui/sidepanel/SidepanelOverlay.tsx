'use client';

/**
 * Sidepanel, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as SidepanelPrimitive from '@radix-ui/react-dialog';
import * as React from 'react';
import { cn } from '../../lib/utils';

import { useDefaultMotion } from '../../lib/motion/MotionProvider';
import type { SidepanelOverlayProps } from './Sidepanel.types';
import { sidepanelOverlayClassName, sidepanelOverlayMotionVariants } from './Sidepanel.variants';

const SidepanelOverlay = React.forwardRef<
  React.ComponentRef<typeof SidepanelPrimitive.Overlay>,
  SidepanelOverlayProps
>(({ className, defaultMotion, ...props }, ref) => {
  const motion = useDefaultMotion(defaultMotion);

  return (
    <SidepanelPrimitive.Overlay
      data-slot="sidepanel-overlay"
      className={cn(
        sidepanelOverlayClassName,
        sidepanelOverlayMotionVariants({ enabled: motion }),
        className,
      )}
      {...props}
      ref={ref}
    />
  );
});

SidepanelOverlay.displayName = 'Sidepanel.Overlay';

export { SidepanelOverlay };
