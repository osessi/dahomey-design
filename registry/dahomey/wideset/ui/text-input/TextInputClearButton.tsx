'use client';

/**
 * TextInput, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { XIcon } from "../../lib/icons";
import React from 'react';
import { cn } from '../../lib/utils';

import { IconButton } from '../button/IconButton';
import { useTextInputContext } from './TextInput.context';
import { setNativeInputValue } from './TextInput.logic';
import type { TextInputClearButtonProps } from './TextInput.types';
import {
  textInputClearButtonIconVariants,
  textInputClearButtonVariants,
} from './TextInput.variants';

export const TextInputClearButton = React.forwardRef<HTMLButtonElement, TextInputClearButtonProps>(
  (
    {
      icon = XIcon,
      'aria-label': ariaLabel = 'Clear',
      onClear,
      onClick,
      onMouseDown,
      className,
      iconClassName,
      defaultMotion,
      ...props
    },
    ref,
  ) => {
    const { size, disabled, currentValue, inputRef, inputProps, motion } = useTextInputContext();

    if (!currentValue || disabled || inputProps?.readOnly) return null;

    return (
      <IconButton
        ref={ref}
        data-slot="text-input-clear-button"
        aria-label={ariaLabel}
        icon={icon}
        preset="ghost"
        variant="secondary"
        iconClassName={cn(textInputClearButtonIconVariants({ size }), iconClassName)}
        className={cn(textInputClearButtonVariants({ size }), className)}
        defaultMotion={defaultMotion ?? motion}
        {...props}
        // Mouse-down moves focus to the button before the click lands, so the
        // field visibly loses its focus ring for a frame. Keep focus where it is.
        onMouseDown={(event) => {
          onMouseDown?.(event);
          event.preventDefault();
        }}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          event.preventDefault();
          event.stopPropagation();
          const input = inputRef.current;
          if (!input) return;
          // A real `input` event, so every `onChange` on the input (and form
          // libraries reading `event.target.name`) sees the clear as an edit.
          setNativeInputValue(input, '');
          input.focus();
          onClear?.();
        }}
      />
    );
  },
);

TextInputClearButton.displayName = 'TextInput.ClearButton';
