"use client";

/**
 * Champ de couleur demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ColorField } from "@/registry/dahomey/vipui/ui/color-field";

function ColorFieldDemo() {
  return (
    <ColorField
      label="Accent color"
      defaultValue="#4567d4"
      className="w-full max-w-xs"
    />
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Champ de couleur</h2>
      <ColorFieldDemo />
    </>
  );
}
