/**
 * Popup, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

import { menuFadeMotion } from '../../lib/motion/recipes';

export const popupContainerClassName = cn(
  'rounded-ws-container-lg flex w-[492px] flex-col',
  'bg-ws-static-overlay text-ws-static-base',
  'shadow-ws-high',
  'z-ws-popout',
  'outline-hidden',
);

export const popupContainerMotionVariants = cva('', {
  variants: {
    enabled: { true: menuFadeMotion, false: '' },
  },
  defaultVariants: { enabled: true },
});
