"use client";

/**
 * Bilingual Bubble demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BilingualBubble } from "@/registry/dahomey/mangacn/signature/bilingual-bubble"

function Preview() {
  return (
    <div className="flex flex-col items-center gap-1">
      <BilingualBubble original="おはよう！今日もがんばろう。" translation="Morning! Let's give it our all today." tail="bottom" tailAlign="start" switchAlign="start" />
      <span className="px-2 font-letter text-sm uppercase">Rin</span>
    </div>
  )
}


export default Preview
