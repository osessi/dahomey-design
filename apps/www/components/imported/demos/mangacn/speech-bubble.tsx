"use client";

/**
 * Speech Bubble demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SpeechBubble } from "@/registry/dahomey/mangacn/signature/speech-bubble"

function Shapes() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-12 py-4">
      <SpeechBubble>Did you hear that?</SpeechBubble>
      <SpeechBubble variant="shout" tail="bottom" tailAlign="end">
        Get down!
      </SpeechBubble>
      <SpeechBubble variant="thought" tail="start" tailAlign="center">
        Something is off…
      </SpeechBubble>
    </div>
  )
}


export default Shapes
