"use client";

/**
 * Champ à masque de saisie demo, from Form Builder (https://www.shadcn-form.com).
 * Copyright (c) 2025 Hasan Harman. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { MaskedInput } from "@/registry/dahomey/formbuilder/masked-input";

export default function Demo() {
  const [value, setValue] = React.useState("0197001234");
  return (
    <label className="flex w-full max-w-xs flex-col gap-1.5 text-sm">
      <span className="font-medium">Téléphone</span>
      <MaskedInput mask="99 99 99 99 99" value={value} onValueChange={setValue} />
      <span className="text-xs text-muted-foreground">Format : 01 97 00 12 34</span>
    </label>
  );
}
