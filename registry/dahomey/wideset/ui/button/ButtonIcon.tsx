'use client';

/**
 * Button, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

import { useButtonContext } from './Button.context';
import type { ButtonIconProps } from './Button.types';
import { buttonIconVariants } from './ButtonIcon.variants';

const ButtonIcon = forwardRef<SVGSVGElement, ButtonIconProps>(
  ({ icon: Icon, className, ...props }, ref) => {
    const { size } = useButtonContext();

    return (
      <Icon
        ref={ref}
        data-slot="button-icon"
        className={cn(buttonIconVariants({ size }), className)}
        {...props}
        aria-hidden="true"
        focusable="false"
      />
    );
  },
);

ButtonIcon.displayName = 'Button.Icon';

export { ButtonIcon };
