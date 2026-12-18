"use client";

/**
 * Sélecteur de couleur demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ColorArea, ColorSlider, SliderTrack } from "react-aria-components";
import { ColorField } from "@/registry/dahomey/vipui/ui/color-field";
import { ColorPicker } from "@/registry/dahomey/vipui/ui/color-picker";
import { ColorSwatch } from "@/registry/dahomey/vipui/ui/color-swatch";
import { ColorThumb } from "@/registry/dahomey/vipui/ui/color-thumb";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/dahomey/vipui/ui/input-group";

// The picker's panel, shown open: the same parts the popover holds.
function ColorPickerDemo() {
  return (
    <ColorPicker defaultValue="#c4521a">
      <div className="grid w-64 gap-3 rounded-xl border border-border bg-card p-3">
        <ColorArea colorSpace="hsb" xChannel="saturation" yChannel="brightness" aria-label="Saturation and brightness" className="aspect-square w-full rounded-lg ring-1 ring-inset ring-foreground/20">
          <ColorThumb />
        </ColorArea>
        <ColorSlider colorSpace="hsb" channel="hue" aria-label="Hue" className="py-0.5">
          <SliderTrack className="relative h-5 rounded-full ring-1 ring-inset ring-foreground/20">
            <ColorThumb className="top-1/2" />
          </SliderTrack>
        </ColorSlider>
        <div className="flex items-center gap-2">
          <ColorSwatch className="size-8 shrink-0 rounded-md" />
          <ColorField aria-label="Hex" size="sm" className="min-w-0 flex-1">
            <InputGroup>
              <InputGroupAddon aria-hidden="true">Hex</InputGroupAddon>
              <InputGroupInput className="min-w-0 font-mono tabular-nums" />
            </InputGroup>
          </ColorField>
        </div>
      </div>
    </ColorPicker>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Sélecteur de couleur</h2>
      <ColorPickerDemo />
    </>
  );
}
