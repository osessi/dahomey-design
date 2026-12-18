/**
 * ActionBar, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

export const actionBarVariants = cva(
  'rounded-ws-container-lg bg-ws-static-overlay shadow-ws-medium gap-ws-5 px-ws-11 py-ws-9 z-ws-sticky fixed flex items-center data-[state=closed]:pointer-events-none data-[state=closed]:opacity-0',
  {
    variants: {
      position: {
        top: 'top-ws-9',
        bottom: 'bottom-ws-9',
      },
      align: {
        left: 'left-ws-9',
        center: 'left-1/2 -translate-x-1/2',
        right: 'right-ws-9',
      },
    },
    defaultVariants: {
      position: 'bottom',
      align: 'center',
    },
  },
);

export const actionBarMotionVariants = cva('', {
  variants: {
    enabled: {
      true: cn(
        'data-[state=open]:animate-in data-[state=closed]:animate-out',
        'data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0',
        'ease-(--ws-motion-ease-smooth-out) data-[state=open]:duration-(--ws-motion-duration-slow)',
        'data-[state=closed]:duration-(--ws-motion-duration-medium)',
      ),
      false: '',
    },
    position: {
      top: '',
      bottom: '',
    },
  },
  compoundVariants: [
    {
      enabled: true,
      position: 'top',
      className:
        'data-[state=open]:ws-slide-in-from-top-4 data-[state=closed]:ws-slide-out-to-top-4',
    },
    {
      enabled: true,
      position: 'bottom',
      className:
        'data-[state=open]:slide-in-from-bottom-ws-4 data-[state=closed]:slide-out-to-bottom-ws-4',
    },
  ],
  defaultVariants: { enabled: true, position: 'bottom' },
});
