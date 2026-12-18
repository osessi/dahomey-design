"use client";

/**
 * Choix parmi des pastilles demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  ColorSwatchPicker,
  ColorSwatchPickerItem,
} from "@/registry/dahomey/vipui/ui/color-swatch-picker";

function ColorSwatchPickerDemo() {
  return (
    <div className="grid gap-3">
      <span id="accent-color-label" className="text-sm font-medium">
        Accent color
      </span>
      <ColorSwatchPicker
        aria-labelledby="accent-color-label"
        defaultValue="#4567d4"
      >
        <ColorSwatchPickerItem color="#4567d4" aria-label="Blue" />
        <ColorSwatchPickerItem color="#af4d65" aria-label="Rose" />
        <ColorSwatchPickerItem color="#228571" aria-label="Teal" />
        <ColorSwatchPickerItem color="#a96c22" aria-label="Amber" />
      </ColorSwatchPicker>
    </div>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Choix parmi des pastilles</h2>
      <ColorSwatchPickerDemo />
    </>
  );
}
