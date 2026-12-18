'use client';

/**
 * Toast, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from '../../lib/utils';

import { Button } from '../button/Button';
import { useToastState } from './Toast.context';
import type { ToastActionProps } from './Toast.types';
import { toastActionVariants } from './Toast.variants';

const ToastAction = ({
  preset = 'border',
  variant = 'inverse',
  size = 'sm',
  children,
  className,
  ...props
}: ToastActionProps) => {
  const toastState = useToastState();

  return (
    <Button
      data-slot="toast-action"
      preset={preset}
      variant={variant}
      size={size}
      className={cn(
        toastActionVariants({ status: toastState.status, variant: toastState.variant }),
        className,
      )}
      {...props}
    >
      {children}
    </Button>
  );
};

ToastAction.displayName = 'Toast.Action';

export { ToastAction };
