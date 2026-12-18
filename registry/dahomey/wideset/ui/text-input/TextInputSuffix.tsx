'use client';

/**
 * TextInput, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TextInputInfo, type TextInputInfoProps } from './TextInputInfo';

export type TextInputSuffixProps = Omit<TextInputInfoProps, 'position'>;

export const TextInputSuffix = (props: TextInputSuffixProps) => {
  return <TextInputInfo data-slot="text-input-suffix" position="suffix" {...props} />;
};

TextInputSuffix.displayName = 'TextInput.Suffix';
