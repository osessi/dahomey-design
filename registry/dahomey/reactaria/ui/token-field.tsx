'use client';

/**
 * Champ à jetons du kit React Aria, from React Aria (https://react-aria.adobe.com).
 * Copyright 2019 Adobe. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from 'react';
import {
  TokenField as AriaTokenField,
  TokenInput as AriaTokenInput,
  Token as AriaToken,
  type TokenFieldProps as AriaTokenFieldProps,
  type TokenInputProps,
  type TokenProps,
  type TokenFieldValue
} from 'react-aria-components/TokenField';
import {composeRenderProps} from 'react-aria-components/composeRenderProps';
import {tv} from './tv';
import {Description, Label, fieldBorderStyles} from './field';
import {composeTailwindRenderProps, focusRing} from './utils';

const tokenFieldStyles = tv({
  base: 'flex flex-col gap-1 font-sans w-full'
});

const tokenInputStyles = tv({
  extend: focusRing,
  base: 'group border-1 rounded-lg font-sans text-sm py-2 px-3 [&[aria-multiline=true]]:min-h-[100px] box-border w-full transition bg-surface-1 forced-colors:bg-[Field] text-foreground/80 outline-0 disabled:text-muted-foreground/50 disabled:select-none [-webkit-tap-highlight-color:transparent]',
  variants: {
    isFocused: fieldBorderStyles.variants.isFocusWithin,
    isDisabled: fieldBorderStyles.variants.isDisabled
  }
});

const tokenStyles = tv({
  extend: focusRing,
  base: 'inline-flex items-center rounded-full h-5 px-2 py-px mx-0.5 cursor-default whitespace-nowrap bg-primary/15 text-[color-mix(in_srgb,var(--primary)_55%,var(--foreground))] transition [-webkit-tap-highlight-color:transparent] selection:bg-transparent group-data-disabled:bg-surface-2 group-data-disabled:text-muted-foreground/50 forced-colors:group-data-disabled:text-[GrayText]',
  variants: {
    isSelected: {
      true: 'bg-primary text-primary-foreground forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-color-adjust-none'
    }
  }
});

export interface TokenFieldProps<T extends TokenFieldValue = TokenFieldValue> extends Omit<
  AriaTokenFieldProps<T>,
  'children'
> {
  label?: string;
  description?: string;
  inputRef?: React.Ref<HTMLDivElement>;
  children: TokenInputProps['children'];
}

export function TokenField<T extends TokenFieldValue = TokenFieldValue>({
  label,
  description,
  className,
  inputRef,
  children,
  ...props
}: TokenFieldProps<T>) {
  return (
    <AriaTokenField
      {...props}
      className={composeTailwindRenderProps(className, tokenFieldStyles())}>
      {label && <Label>{label}</Label>}
      <AriaTokenInput ref={inputRef} className={tokenInputStyles}>
        {children}
      </AriaTokenInput>
      {description && <Description>{description}</Description>}
    </AriaTokenField>
  );
}

export function Token(props: TokenProps) {
  return (
    <AriaToken
      {...props}
      className={composeRenderProps(props.className, (className, renderProps) =>
        tokenStyles({...renderProps, className})
      )}
    />
  );
}
