/**
 * RadioButton, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

import { boxFillMotion } from '../../lib/motion/recipes';

export const radioVariants = cva(
  cn(
    'group relative box-border flex cursor-pointer border',
    'disabled:wds-disabled focus-visible:wds-focus-visible',
    'data-[state=checked]:border-2',
    'data-[state=checked]:disabled:bg-ws-dynamic-secondary-alpha-default',
    'data-[state=checked]:disabled:border-ws-dynamic-secondary-disabled',
  ),
  {
    variants: {
      size: {
        // my-ws-2 reproduces Figma's 16×20 Control Container (paddingTop/Bottom = 2)
        // so the sm control centers against the 20px label line.
        sm: 'size-ws-control-sm my-ws-2 rounded-full',
        lg: 'size-ws-control-md rounded-full',
      },
      variant: {
        primary: cn(
          'outline-ws-dynamic-primary-strong-default bg-ws-static-highlight-base border-ws-static-strong',

          'data-[state=unchecked]:border-ws-static-strong',
          'data-[state=unchecked]:hover:border-ws-dynamic-secondary-hover',
          'data-[state=unchecked]:active:border-ws-dynamic-secondary-pressed',
          'data-[state=unchecked]:disabled:bg-ws-dynamic-secondary-alpha-default',
          'data-[state=unchecked]:disabled:border-ws-dynamic-secondary-disabled',

          'data-[state=checked]:border-ws-dynamic-primary-strong-default',
          'data-[state=checked]:bg-ws-dynamic-secondary-alpha-default',
          'data-[state=checked]:hover:bg-ws-dynamic-primary-alpha-hover',
          'data-[state=checked]:hover:border-ws-dynamic-primary-strong-hover',
          'data-[state=checked]:active:bg-ws-dynamic-primary-alpha-pressed',
          'data-[state=checked]:active:border-ws-dynamic-primary-strong-pressed',
        ),
        danger: cn(
          'outline-ws-dynamic-danger-strong-default bg-ws-static-highlight-base border-ws-dynamic-danger-strong-default',

          'data-[state=unchecked]:border-ws-dynamic-danger-strong-default',
          'data-[state=unchecked]:hover:border-ws-dynamic-danger-strong-hover',
          'data-[state=unchecked]:active:border-ws-dynamic-danger-strong-pressed',
          'data-[state=unchecked]:disabled:bg-ws-dynamic-secondary-alpha-default',
          'data-[state=unchecked]:disabled:border-ws-dynamic-secondary-disabled',

          'data-[state=checked]:bg-ws-dynamic-danger-alpha-default',
          'data-[state=checked]:hover:bg-ws-dynamic-danger-alpha-hover',
          'data-[state=checked]:hover:border-ws-dynamic-danger-strong-hover',
          'data-[state=checked]:active:bg-ws-dynamic-danger-alpha-pressed',
          'data-[state=checked]:active:border-ws-dynamic-danger-strong-pressed',
        ),
      },
    },
    defaultVariants: {
      size: 'lg',
      variant: 'primary',
    },
  },
);

export const radioMotionVariants = cva('', {
  variants: {
    enabled: { true: boxFillMotion, false: '' },
  },
  defaultVariants: { enabled: true },
});

export const radioIndicatorMotionVariants = cva('', {
  variants: {
    enabled: {
      true: cn(
        'animate-in fade-in-0 zoom-in-[0.4]',
        'fill-mode-both duration-(--ws-motion-duration-fast) ease-(--ws-motion-ease-bounce)',
      ),
      false: '',
    },
  },
  defaultVariants: { enabled: true },
});

export const radioIndicatorVariants = cva(
  cn(
    'rounded-full',
    'group-radix-state-unchecked:hidden group-disabled:bg-ws-dynamic-primary-disabled',
  ),
  {
    variants: {
      variant: {
        primary: cn(
          'bg-ws-dynamic-primary-default',
          'group-hover:bg-ws-dynamic-primary-hover',
          'group-active:bg-ws-dynamic-primary-pressed',
        ),
        danger: cn(
          'bg-ws-dynamic-danger-default',
          'group-hover:bg-ws-dynamic-danger-hover',
          'group-active:bg-ws-dynamic-danger-pressed',
        ),
      },
      size: {
        // Figma binds the sm dot to Size/5 (=8px); the lg dot is an unbound raw 10px in Figma.
        sm: 'size-ws-5',
        lg: 'h-[10px] w-[10px]',
      },
    },
  },
);
