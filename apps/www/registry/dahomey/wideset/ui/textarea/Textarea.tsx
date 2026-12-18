'use client';

/**
 * Textarea, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react';
import { cn } from '../../lib/utils';

import { useDefaultMotion } from '../../lib/motion/MotionProvider';
import type { TextareaProps } from './Textarea.types';
import {
  textareaMotionVariants,
  textareaVariants,
  textareaWrapperVariants,
} from './Textarea.variants';

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      size = 'md',
      variant = 'primary',
      disabled = false,
      resize = 'vertical',
      className,
      contentClassName,
      defaultMotion,
      ...props
    },
    ref,
  ) => {
    const motion = useDefaultMotion(defaultMotion);
    const canResizeHorizontally = resize === 'horizontal' || resize === 'both';
    const widthClass = props.cols
      ? `w-auto`
      : canResizeHorizontally
        ? `w-full`
        : `w-full max-w-full`;

    return (
      <div
        data-slot="textarea"
        className={cn(
          textareaWrapperVariants({ size, disabled, variant, resize }),
          textareaMotionVariants({ enabled: motion }),
          widthClass,
          className,
        )}
      >
        <textarea
          aria-invalid={variant === 'danger' || undefined}
          data-disabled={disabled || undefined}
          disabled={disabled}
          ref={ref}
          {...props}
          className={cn(textareaVariants({ size }), widthClass, contentClassName)}
        />
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';

export { Textarea };
