/**
 * Champ de texte riche, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { JSONContent } from "@tiptap/core";

export interface RichTextFieldProps {
  className?: string;
  defaultValue?: JSONContent;
  description?: string;
  disabled?: boolean;
  error?: string;
  id?: string;
  invalid?: boolean;
  label: string;
  maxLength?: number;
  onBlur?: () => void;
  onChange?: (value: JSONContent) => void;
  placeholder?: string;
  value?: JSONContent;
}
