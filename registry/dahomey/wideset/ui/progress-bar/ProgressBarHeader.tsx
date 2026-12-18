'use client';

/**
 * ProgressBar, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import { useProgressBarContext } from './ProgressBar.context';
import type { ProgressBarHeaderProps } from './ProgressBar.types';

const ProgressBarHeader = React.forwardRef<HTMLDivElement, ProgressBarHeaderProps>(
  ({ className, ...props }, ref) => {
    useProgressBarContext();

    return (
      <div
        ref={ref}
        data-slot="progress-bar-header"
        className={cn('gap-ws-3 flex items-center justify-between', className)}
        {...props}
      />
    );
  },
);
ProgressBarHeader.displayName = 'ProgressBar.Header';

export { ProgressBarHeader };
