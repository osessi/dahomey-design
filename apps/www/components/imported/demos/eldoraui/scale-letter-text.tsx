"use client";

/**
 * scale-letter-text demo, from Eldora UI (https://www.eldoraui.site).
 * Copyright (c) Mudunuri Bhaskara Karthikeya Varma. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ScaleLetterText from "@/registry/dahomey/eldoraui/scale-letter-text"

export function ScaleLetterTextDemo() {
  return (
    <ScaleLetterText
      className="font-display text-center text-4xl font-bold -tracking-widest text-foreground md:text-7xl md:leading-[5rem]"
      text="Hover Me"
    />
  )
}

export default ScaleLetterTextDemo;
