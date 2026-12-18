"use client";

/**
 * seperate-away-text demo, from Eldora UI (https://www.eldoraui.site).
 * Copyright (c) Mudunuri Bhaskara Karthikeya Varma. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SeparateAwayText } from "@/registry/dahomey/eldoraui/seperate-away-text"

export function SeparateAwayTextDemo() {
  return (
    <SeparateAwayText
      className="font-display text-center text-4xl font-bold -tracking-widest text-foreground md:text-7xl md:leading-[5rem]"
      textLeft="Seperate"
      textRight="Away"
    />
  )
}

export default SeparateAwayTextDemo;
