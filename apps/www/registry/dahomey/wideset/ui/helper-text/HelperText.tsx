'use client';

/**
 * HelperText, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CircleAlertIcon, CircleCheckIcon, TriangleAlertFilledIcon } from "../../lib/icons";
import * as React from 'react';
import { cn } from '../../lib/utils';
import { hasContent } from '../../lib/helpers';

import type { HelperTextProps } from './HelperText.types';
import { helperTextIconVariants, helperTextVariants } from './HelperText.variants';

const iconsByState = {
  error: CircleAlertIcon,
  warning: TriangleAlertFilledIcon,
  success: CircleCheckIcon,
};

export const HelperText = React.forwardRef<HTMLSpanElement, HelperTextProps>(
  ({ children, state, showIcon, className, ...props }, ref) => {
    if (!hasContent(children) && !showIcon) return null;

    const Icon = iconsByState[state as keyof typeof iconsByState];

    return (
      <span
        ref={ref}
        data-slot="helper-text"
        role={state === 'error' ? 'alert' : undefined}
        className={cn(helperTextVariants({ state }), className)}
        {...props}
      >
        {showIcon && state && state !== 'default' && (
          <Icon
            aria-hidden="true"
            focusable="false"
            className={helperTextIconVariants({ state })}
          />
        )}
        {children}
      </span>
    );
  },
);
HelperText.displayName = 'HelperText';
