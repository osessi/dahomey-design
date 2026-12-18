'use client';

/**
 * LinkButton, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Slot } from '@radix-ui/react-slot';
import React from 'react';
import { cn } from '../../lib/utils';

import { useDefaultMotion } from '../../lib/motion/MotionProvider';
import { ButtonTruncatedText } from './ButtonTruncatedText';
import type { LinkButtonWithSubComponents } from './LinkButton.types';
import { linkButtonMotionVariants, linkButtonVariants } from './LinkButton.variants';

const LinkButton = React.forwardRef(
  (
    {
      className,
      variant,
      size,
      underlined,
      asChild = false,
      defaultMotion,
      children,
      disabled,
      onClick,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'a';
    const motion = useDefaultMotion(defaultMotion);

    return (
      <Comp
        className={cn(
          linkButtonVariants({ size, variant, underlined }),
          linkButtonMotionVariants({ enabled: motion }),
          className,
        )}
        ref={ref}
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        data-slot="link-button"
        {...props}
        onClickCapture={
          disabled
            ? (event: React.MouseEvent<HTMLAnchorElement>) => {
                event.preventDefault();
                event.stopPropagation();
              }
            : props.onClickCapture
        }
        onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
          if (disabled) {
            event.preventDefault();
            return;
          }
          onClick?.(event);
        }}
      >
        {children}
      </Comp>
    );
  },
) as LinkButtonWithSubComponents;

LinkButton.displayName = 'LinkButton';
export const LinkButtonTruncatedText = ButtonTruncatedText;
LinkButton.TruncatedText = LinkButtonTruncatedText;

export { LinkButton };
