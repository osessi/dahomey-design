'use client';

/**
 * FieldLabel, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import type { FieldLabelSuffixProps } from './FieldLabel.types';

export const FieldLabelSuffix = React.forwardRef<HTMLSpanElement, FieldLabelSuffixProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="field-label-suffix"
      className={cn('text-ws-static-subtle typography-label-sm shrink-0', className)}
      {...props}
    />
  ),
);

FieldLabelSuffix.displayName = 'FieldLabel.Suffix';
