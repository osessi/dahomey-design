"use client";

/**
 * wavy-text demo, from Eldora UI (https://www.eldoraui.site).
 * Copyright (c) Mudunuri Bhaskara Karthikeya Varma. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { WavyText } from "@/registry/dahomey/eldoraui/wavy-text"

export function WavyTextDemo() {
  return (
    <WavyText
      className="font-display text-center text-4xl font-bold -tracking-widest text-foreground md:text-7xl md:leading-[5rem]"
      text="Wavy Text"
    />
  )
}

export default WavyTextDemo;
