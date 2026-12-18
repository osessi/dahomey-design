'use client';

/**
 * FieldLabel, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import { useFieldLabelContext } from './FieldLabel.context';
import type { FieldLabelRequiredIndicatorProps } from './FieldLabel.types';

export const FieldLabelRequiredIndicator = React.forwardRef<
  HTMLSpanElement,
  FieldLabelRequiredIndicatorProps
>(({ className, children = '*', ...props }, ref) => {
  const { required } = useFieldLabelContext();
  if (!required) return null;

  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="field-label-required-indicator"
      className={cn('text-ws-semantic-negative typography-label-sm shrink-0', className)}
      {...props}
    >
      {children}
    </span>
  );
});

FieldLabelRequiredIndicator.displayName = 'FieldLabel.RequiredIndicator';
