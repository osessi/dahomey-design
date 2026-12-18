'use client';

/**
 * Sidepanel, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as SidepanelPrimitive from '@radix-ui/react-dialog';
import * as React from 'react';
import { cn } from '../../lib/utils';
import { use } from "react";
import { PreviewFrame, PreviewMode, previewLayer } from "../../lib/preview";

import { useDefaultMotion } from '../../lib/motion/MotionProvider';
import type { SidepanelPanelProps } from './Sidepanel.types';
import { sidepanelPanelMotionVariants, sidepanelPanelVariants } from './Sidepanel.variants';
import { SidepanelOverlay } from './SidepanelOverlay';

const SidepanelPanel = React.forwardRef<
  React.ComponentRef<typeof SidepanelPrimitive.Content>,
  SidepanelPanelProps
>(({ side = 'right', size, className, children, defaultMotion, ...props }, ref) => {
  const motion = useDefaultMotion(defaultMotion);

  return (
    <SidepanelPrimitive.Portal container={use(PreviewFrame) ?? undefined}>
      <SidepanelOverlay defaultMotion={motion} />
      <SidepanelPrimitive.Content {...(use(PreviewMode) ? previewLayer : {})}
        ref={ref}
        data-slot="sidepanel-panel"
        className={cn(
          sidepanelPanelVariants({ side, size }),
          sidepanelPanelMotionVariants({ enabled: motion, side }),
          className,
        )}
        {...props}
      >
        {children}
      </SidepanelPrimitive.Content>
    </SidepanelPrimitive.Portal>
  );
});

SidepanelPanel.displayName = 'Sidepanel.Panel';

export { SidepanelPanel };
