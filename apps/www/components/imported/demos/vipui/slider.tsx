"use client";

/**
 * Curseur demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Slider } from "@/registry/dahomey/vipui/ui/slider";

function SliderDemo() {
  return (
    <Slider
      label="Volume"
      minValue={0}
      maxValue={100}
      defaultValue={40}
      className="w-full max-w-sm"
    />
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Curseur</h2>
      <SliderDemo />
    </>
  );
}
