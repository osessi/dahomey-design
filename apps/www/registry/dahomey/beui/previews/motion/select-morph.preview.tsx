"use client";

/**
 * Select Morph Select, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  MorphSelect,
  MorphSelectContent,
  MorphSelectItem,
  MorphSelectTrigger,
  MorphSelectValue,
} from "../../motion/select-morph";

export function SelectMorphPreview() {
  const [value, setValue] = useState("next");
  return (
    <div className="w-56">
      <MorphSelect sound value={value} onValueChange={setValue}>
        <MorphSelectTrigger>
          <MorphSelectValue placeholder="Pick a plan" />
        </MorphSelectTrigger>
        <MorphSelectContent>
          <MorphSelectItem value="next">Starter</MorphSelectItem>
          <MorphSelectItem value="remix">Team</MorphSelectItem>
          <MorphSelectItem value="astro">Business</MorphSelectItem>
          <MorphSelectItem value="vite">Enterprise</MorphSelectItem>
        </MorphSelectContent>
      </MorphSelect>
    </div>
  );
}
