"use client";

/**
 * letter-pull-up-text demo, from Eldora UI (https://www.eldoraui.site).
 * Copyright (c) Mudunuri Bhaskara Karthikeya Varma. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LetterPullUpText } from "@/registry/dahomey/eldoraui/letter-pull-up-text"

export function LetterPullUpTextDemo() {
  return (
    <LetterPullUpText
      className="font-display text-center text-4xl font-bold -tracking-widest text-foreground md:text-7xl md:leading-[5rem]"
      text="Letter Pull Up"
    />
  )
}

export default LetterPullUpTextDemo;
