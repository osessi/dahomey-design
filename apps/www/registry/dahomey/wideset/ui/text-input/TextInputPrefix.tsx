'use client';

/**
 * TextInput, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TextInputInfo, type TextInputInfoProps } from './TextInputInfo';

export type TextInputPrefixProps = Omit<TextInputInfoProps, 'position'>;

export const TextInputPrefix = (props: TextInputPrefixProps) => {
  return <TextInputInfo data-slot="text-input-prefix" position="prefix" {...props} />;
};

TextInputPrefix.displayName = 'TextInput.Prefix';
