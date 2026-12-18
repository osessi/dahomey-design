'use client';

/**
 * Select, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import type { SelectOptionContentProps } from './Select.types';

export const SelectOptionContent = React.forwardRef<HTMLDivElement, SelectOptionContentProps>(
  ({ children, className, ...props }, ref) => (
    <div
      data-slot="select-option-content"
      ref={ref}
      className={cn(
        'gap-ws-5 flex min-w-0 flex-1 flex-row items-center overflow-hidden',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  ),
);

SelectOptionContent.displayName = 'SelectOptionContent';
