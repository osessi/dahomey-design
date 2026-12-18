'use client';

/**
 * ActionBar, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { XIcon } from "../../lib/icons";
import { forwardRef, useMemo } from 'react';

import { cn } from '../../lib/utils';
import { useDefaultMotion } from '../../lib/motion/MotionProvider';
import { IconButton } from '../button/IconButton';
import type { ActionBarProps } from './ActionBar.types';
import { actionBarMotionVariants, actionBarVariants } from './ActionBar.variants';

export const ActionBar = forwardRef<HTMLDivElement, ActionBarProps>(
  (
    {
      amountSelected,
      isOpen,
      position,
      align,
      className,
      children,
      onClose,
      closeAriaLabel = 'Close',
      defaultMotion,
      ...props
    },
    ref,
  ) => {
    const motion = useDefaultMotion(defaultMotion);
    const hasAmountForLeading =
      amountSelected !== undefined &&
      (typeof amountSelected !== 'number' || !Number.isNaN(amountSelected));

    const hasLeading = Boolean(onClose || hasAmountForLeading);
    const hasActions = children != null;

    const amountSelectedLabel = useMemo(() => {
      if (amountSelected === undefined) {
        return undefined;
      }

      if (typeof amountSelected === 'number') {
        if (Number.isNaN(amountSelected)) {
          return undefined;
        }
        return `${amountSelected} selected`;
      }

      const [count, format] = amountSelected;
      return format(count);
    }, [amountSelected]);

    return (
      <div
        ref={ref}
        data-slot="action-bar"
        data-state={isOpen ? 'open' : 'closed'}
        aria-hidden={isOpen ? undefined : true}
        inert={isOpen ? undefined : true}
        className={cn(
          actionBarVariants({ position, align }),
          actionBarMotionVariants({ enabled: motion, position }),
          hasLeading && hasActions && 'gap-ws-19',
          className,
        )}
        {...props}
      >
        {hasLeading && (
          <div className="gap-ws-9 flex items-center">
            {onClose && (
              <IconButton
                preset="border"
                variant="secondary"
                size="sm"
                icon={XIcon}
                onClick={onClose}
                aria-label={closeAriaLabel}
                defaultMotion={motion}
              />
            )}
            {amountSelectedLabel != null && (
              <span className="text-ws-static-base typography-label-strong-sm tracking-ws-tight-25 font-ws-medium whitespace-nowrap">
                {amountSelectedLabel}
              </span>
            )}
          </div>
        )}
        {hasActions && <div className="gap-ws-5 flex min-w-0 items-center">{children}</div>}
      </div>
    );
  },
);

ActionBar.displayName = 'ActionBar';
