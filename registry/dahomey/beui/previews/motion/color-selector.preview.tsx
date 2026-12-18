"use client";

/**
 * Animated Color Selector, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  ColorSelector,
  ColorSelectorItem,
  ColorSelectorLabel,
  ColorSelectorList,
} from "../../motion/color-selector";

export function ColorSelectorPreview() {
  return (
    <ColorSelector defaultValue="blue" name="accent">
      <ColorSelectorLabel>Accent</ColorSelectorLabel>
      <ColorSelectorList>
        <ColorSelectorItem value="blue" color="#3478f6" label="Blue" />
        <ColorSelectorItem value="cyan" color="#3fb1d8" label="Cyan" />
        <ColorSelectorItem value="pink" color="#e66aa4" label="Pink" />
        <ColorSelectorItem value="red" color="#e55656" label="Red" />
        <ColorSelectorItem value="orange" color="#ed9141" label="Orange" />
        <ColorSelectorItem value="amber" color="#e5b63c" label="Amber" />
        <ColorSelectorItem value="green" color="#65a65a" label="Green" />
        <ColorSelectorItem value="teal" color="#169d83" label="Teal" />
      </ColorSelectorList>
    </ColorSelector>
  );
}
