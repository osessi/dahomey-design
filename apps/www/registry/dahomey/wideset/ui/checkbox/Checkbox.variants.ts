/**
 * Checkbox, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

import { boxFillMotion } from '../../lib/motion/recipes';

export const checkboxVariants = cva(
  cn(
    'group relative flex cursor-pointer border',
    'disabled:wds-disabled focus-visible:wds-focus-visible',
    'data-[state=unchecked]:disabled:border-ws-dynamic-secondary-disabled data-[state=unchecked]:disabled:bg-ws-static-alpha-subtle',
    'data-[state=checked]:disabled:border-none data-[state=checked]:disabled:bg-ws-dynamic-primary-disabled',
    'data-[state=indeterminate]:disabled:border-none data-[state=indeterminate]:disabled:bg-ws-dynamic-primary-disabled',
  ),
  {
    variants: {
      size: {
        // my-ws-2 reproduces Figma's 16×20 Control Container (paddingTop/Bottom = 2)
        // so the sm control centers against the 20px label line.
        sm: 'w-ws-control-sm h-ws-control-sm rounded-ws-control-sm my-ws-2',
        lg: 'w-ws-control-md h-ws-control-md rounded-ws-control-md',
      },
      variant: {
        primary: cn(
          'outline-ws-dynamic-primary-strong-default',
          'disabled:text-ws-dynamic-on-primary-disabled',

          'data-[state=unchecked]:border-ws-static-strong',
          'data-[state=unchecked]:bg-ws-static-highlight-base',
          'data-[state=unchecked]:hover:border-ws-dynamic-secondary-hover',
          'data-[state=unchecked]:active:border-ws-dynamic-secondary-pressed',

          'data-[state=checked]:border-none',
          'data-[state=checked]:bg-ws-dynamic-primary-default',
          'data-[state=checked]:hover:bg-ws-dynamic-primary-hover',
          'data-[state=checked]:hover:text-ws-dynamic-on-primary-hover',
          'data-[state=checked]:active:bg-ws-dynamic-primary-pressed',
          'data-[state=checked]:active:text-ws-dynamic-on-primary-pressed',

          'data-[state=indeterminate]:border-none',
          'data-[state=indeterminate]:bg-ws-dynamic-primary-default',
          'data-[state=indeterminate]:hover:bg-ws-dynamic-primary-hover',
          'data-[state=indeterminate]:hover:text-ws-dynamic-on-primary-hover',
          'data-[state=indeterminate]:active:bg-ws-dynamic-primary-pressed',
          'data-[state=indeterminate]:active:text-ws-dynamic-on-primary-pressed',
        ),
        danger: cn(
          'outline-ws-dynamic-danger-strong-default',
          'disabled:text-ws-dynamic-on-danger-disabled',

          'data-[state=unchecked]:border-ws-dynamic-danger-strong-default',
          'data-[state=unchecked]:bg-ws-static-highlight-base',
          'data-[state=unchecked]:hover:border-ws-dynamic-danger-strong-hover',
          'data-[state=unchecked]:active:border-ws-dynamic-danger-strong-pressed',

          'data-[state=checked]:border-none',
          'data-[state=checked]:bg-ws-dynamic-danger-default',
          'data-[state=checked]:text-ws-dynamic-on-danger-default',
          'data-[state=checked]:hover:bg-ws-dynamic-danger-hover',
          'data-[state=checked]:hover:text-ws-dynamic-on-danger-hover',
          'data-[state=checked]:active:bg-ws-dynamic-danger-pressed',
          'data-[state=checked]:active:text-ws-dynamic-on-danger-pressed',

          'data-[state=indeterminate]:border-none',
          'data-[state=indeterminate]:bg-ws-dynamic-danger-default',
          'data-[state=indeterminate]:text-ws-dynamic-on-danger-default',
          'data-[state=indeterminate]:hover:bg-ws-dynamic-danger-hover',
          'data-[state=indeterminate]:hover:text-ws-dynamic-on-danger-hover',
          'data-[state=indeterminate]:active:bg-ws-dynamic-danger-pressed',
          'data-[state=indeterminate]:active:text-ws-dynamic-on-danger-pressed',
        ),
      },
    },
    defaultVariants: {
      size: 'lg',
      variant: 'primary',
    },
  },
);

export const checkboxMotionVariants = cva('', {
  variants: {
    enabled: { true: boxFillMotion, false: '' },
  },
  defaultVariants: { enabled: true },
});

export const checkboxIndicatorMotionVariants = cva('', {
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

export const checkboxCheckedIndicatorVariants = cva(
  // size-ws-9 (=16px) pins the icon to Figma's 16×16 check-line instance at both sizes;
  // without it the icon renders at 1em and depends on inherited font-size.
  'group-radix-state-indeterminate:hidden group-radix-state-unchecked:hidden size-ws-9',
  {
    variants: {
      variant: {
        primary: cn(
          'text-ws-dynamic-on-primary-default',
          'group-disabled:text-ws-dynamic-on-primary-disabled',
        ),
        danger: cn(
          'text-ws-dynamic-on-danger-default',
          'group-disabled:text-ws-dynamic-on-danger-disabled',
        ),
      },
    },
  },
);

export const checkboxIndeterminateIndicatorVariants = cva(
  'group-radix-state-checked:hidden group-radix-state-unchecked:hidden h-[2px]',
  {
    variants: {
      variant: {
        primary: cn(
          'bg-(--ws-dynamic-text-on-primary-default)',
          'group-disabled:bg-(--ws-dynamic-text-on-primary-disabled)',
        ),
        danger: cn(
          'bg-(--ws-dynamic-text-on-danger-default)',
          'group-disabled:bg-(--ws-dynamic-text-on-danger-disabled)',
        ),
      },
      size: {
        sm: 'w-[10px]',
        lg: 'w-[10px]',
      },
    },
  },
);
