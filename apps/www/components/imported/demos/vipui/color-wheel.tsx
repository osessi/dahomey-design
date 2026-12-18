"use client";

/**
 * Roue chromatique demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ColorWheel } from "@/registry/dahomey/vipui/ui/color-wheel";

function ColorWheelDemo() {
  return <ColorWheel defaultValue="hsl(210, 70%, 50%)" />;
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Roue chromatique</h2>
      <ColorWheelDemo />
    </>
  );
}
