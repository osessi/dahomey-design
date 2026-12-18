"use client";

/**
 * Autocomplete, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Autocomplete as AriaAutocomplete,
  type AutocompleteProps,
  useFilter,
} from "react-aria-components";

export function Autocomplete({ filter, ...props }: AutocompleteProps) {
  const { contains } = useFilter({ sensitivity: "base" });
  return <AriaAutocomplete filter={filter ?? contains} {...props} />;
}
