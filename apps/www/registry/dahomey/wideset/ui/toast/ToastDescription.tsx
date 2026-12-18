'use client';

/**
 * Toast, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from '../../lib/utils';

import type { ToastDescriptionProps } from './Toast.types';

const ToastDescription = ({ className, ...props }: ToastDescriptionProps) => (
  <span
    data-slot="toast-description"
    className={cn('text-ws-static-subtle', className)}
    {...props}
  />
);

ToastDescription.displayName = 'Toast.Description';

export { ToastDescription };
export type { ToastDescriptionProps };
