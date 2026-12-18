"use client";

/**
 * gradual-spacing-text demo, from Eldora UI (https://www.eldoraui.site).
 * Copyright (c) Mudunuri Bhaskara Karthikeya Varma. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GradualSpacingText } from "@/registry/dahomey/eldoraui/gradual-spacing-text"

export function GradualSpacingTextDemo() {
  return (
    <GradualSpacingText
      className="font-display text-center text-4xl font-bold -tracking-widest text-foreground md:text-7xl md:leading-[5rem]"
      text="Gradual Spacing"
    />
  )
}

export default GradualSpacingTextDemo;
