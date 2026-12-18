/**
 * Card, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

export const cardVariants = cva(
  cn('flex w-full min-w-0 flex-col overflow-clip [overflow-clip-margin:border-box]'),
  {
    variants: {
      variant: {
        bordered:
          'rounded-ws-container-lg bg-ws-static-container text-ws-static-base border-ws-static-base border',
        flat: '',
      },
    },
    defaultVariants: {
      variant: 'bordered',
    },
  },
);

export const CARD_HEADER_CLASS = 'ws-card-header';

export const cardHeaderVariants = cva(cn('flex flex-col'), {
  variants: {
    variant: {
      bordered: 'px-ws-11 pt-ws-9 pb-ws-8',
      flat: 'pb-ws-9 [&:not(:first-child)]:pt-ws-9',
    },
    divider: {
      true: '',
      false: '',
    },
  },
  compoundVariants: [
    {
      variant: 'bordered',
      divider: true,
      className: 'border-ws-static-base [&:not(:last-child)]:border-b',
    },
    // Without the line the content's own top padding is the whole gap under the header.
    {
      variant: 'bordered',
      divider: false,
      className: '[&:has(+[data-slot=card-content])]:pb-0',
    },
  ],
  defaultVariants: {
    variant: 'bordered',
    divider: false,
  },
});

export const cardContentVariants = cva(cn('min-h-full'), {
  variants: {
    variant: {
      bordered: 'p-ws-11',
      flat: '',
    },
  },
  defaultVariants: {
    variant: 'bordered',
  },
});

export const cardFooterVariants = cva(cn('flex'), {
  variants: {
    variant: {
      bordered: 'px-ws-11 py-ws-9',
      flat: 'pt-ws-9',
    },
    divider: {
      true: '',
      false: '',
    },
  },
  compoundVariants: [
    {
      variant: 'bordered',
      divider: true,
      className:
        'border-ws-static-base [&:not(:first-child)]:border-t [.ws-card-header+&]:border-t-0',
    },
    // Without the line the content's own bottom padding is the whole gap above the footer.
    {
      variant: 'bordered',
      divider: false,
      className: '[[data-slot=card-content]+&]:pt-0',
    },
  ],
  defaultVariants: {
    variant: 'bordered',
    divider: false,
  },
});

export const cardMediaVariants = cva(cn('overflow-hidden'), {
  variants: {
    variant: {
      bordered: '-mx-px [&:first-child]:-mt-px [&:last-child]:-mb-px',
      flat: 'rounded-ws-container-md',
    },
  },
  defaultVariants: {
    variant: 'bordered',
  },
});
