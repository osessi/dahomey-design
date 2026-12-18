"use client";

/**
 * Slider with Label, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { Field, FieldLabel } from "../../primitives/field";
import { Slider } from "../../primitives/slider";

export default function SliderWithLabelDemo() {
  const [volume, setVolume] = useState(50);

  return (
    <Field className="max-w-sm">
      <div className="flex items-center justify-between gap-2">
        <FieldLabel id="slider-volume-label">Volume</FieldLabel>
        <span className="text-muted-foreground text-sm tabular-nums">
          {volume}%
        </span>
      </div>
      <Slider
        aria-labelledby="slider-volume-label"
        max={100}
        onValueChange={(value) =>
          setVolume(Array.isArray(value) ? value[0] : value)
        }
        step={1}
        value={[volume]}
      />
    </Field>
  );
}
