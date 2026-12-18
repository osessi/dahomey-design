"use client";

/**
 * Shader Reveal Transition demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ShaderRevealTransition, {
  type ShaderRevealVariant,
} from "@/registry/dahomey/smoothui/shader-reveal-transition";
import { useState } from "react";
import { DemoOptionSelect } from "./_demo-options";
import { TransitionDemoFrame } from "./_transition-demo-frame";

const VARIANTS: { label: string; value: ShaderRevealVariant }[] = [
  { label: "Noise", value: "noise" },
  { label: "Zoom", value: "zoom" },
  { label: "Circle", value: "circle" },
  { label: "Wipe", value: "wipe" },
  { label: "Luma", value: "luma" },
  { label: "Planetary", value: "planetary" },
  { label: "Stripes", value: "stripes" },
  { label: "Push", value: "push" },
];

const ShaderRevealTransitionDemo = () => {
  const [variant, setVariant] = useState<ShaderRevealVariant>("noise");

  return (
    <TransitionDemoFrame
      artwork={["dunes", "meadow"]}
      renderTransition={({ children, className, transitionKey }) => (
        <ShaderRevealTransition
          className={className}
          transitionKey={transitionKey}
          variant={variant}
        >
          {children}
        </ShaderRevealTransition>
      )}
      toolbar={
        <DemoOptionSelect
          label="Effect"
          onChange={(event) => {
            const next = VARIANTS.find(
              ({ value }) => value === event.currentTarget.value
            );
            if (next) {
              setVariant(next.value);
            }
          }}
          options={VARIANTS}
          value={variant}
        />
      }
    />
  );
};

export default ShaderRevealTransitionDemo;
