"use client";

/**
 * Aurora Curtain demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import AuroraCurtain from "@/registry/dahomey/smoothui/aurora-curtain";
import { useState } from "react";
import {
  DemoOptionButton,
  DemoOptionSelect,
  DemoOptionsPanel,
} from "./_demo-options";

const PALETTES = [
  {
    colors: ["var(--brand-3)", "var(--primary)", "var(--primary)"],
    label: "Boreal",
    value: "boreal",
  },
  {
    colors: ["var(--color-orange)", "var(--color-red)", "var(--primary)"],
    label: "Ember",
    value: "ember",
  },
] as const;

const DIRECTIONS = [
  { label: "Up", value: "up" },
  { label: "Down", value: "down" },
] as const;

export default function AuroraCurtainDemo() {
  const [paletteName, setPaletteName] = useState<string>(PALETTES[0].value);
  const [direction, setDirection] = useState<"up" | "down">("up");
  const [paused, setPaused] = useState(false);
  const palette =
    PALETTES.find(({ value }) => value === paletteName) ?? PALETTES[0];

  return (
    <div className="w-full max-w-lg">
      <AuroraCurtain
        bands={4}
        blur={0.34}
        className="aspect-[16/10] w-full rounded-xl bg-foreground dark:bg-surface-2 [&_canvas]:brightness-150"
        colors={[...palette.colors]}
        direction={direction}
        paused={paused}
        speed={2.2}
      />
      <DemoOptionsPanel>
        <DemoOptionSelect
          label="Palette"
          onChange={(event) => setPaletteName(event.currentTarget.value)}
          options={PALETTES}
          value={paletteName}
        />
        <DemoOptionSelect
          label="Direction"
          onChange={(event) =>
            setDirection(event.currentTarget.value === "down" ? "down" : "up")
          }
          options={DIRECTIONS}
          value={direction}
        />
        <DemoOptionButton onClick={() => setPaused((value) => !value)}>
          {paused ? "Resume" : "Pause"}
        </DemoOptionButton>
      </DemoOptionsPanel>
    </div>
  );
}
