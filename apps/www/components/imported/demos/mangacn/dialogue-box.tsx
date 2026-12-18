"use client";

/**
 * Dialogue Box demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import { DialogueBox, type DialogueLine } from "@/registry/dahomey/mangacn/signature/dialogue-box"
import { artSrc } from "./mapless"

// The cast of "Mapless", the showcase's series (AI-generated pictures, see public/art/CREDITS.md).
const SUZU = artSrc("suzu-face", 64)

const SUZU_SHOCK = artSrc("suzu-shock", 64)

const ERASER = artSrc("eraser-helmet", 64)

const KURO = artSrc("kuro", 64)


const LINES: DialogueLine[] = [
  { speaker: "Eraser", portrait: ERASER, text: "Turn back, cartographer. Nothing new gets drawn in this sky." },
  { speaker: "Suzu", portrait: SUZU_SHOCK, side: "end", text: "Then I will draw it anyway. Every island deserves a map!" },
  { speaker: "Eraser", portrait: ERASER, text: "What is drawn can be undone. One stroke of my spear is enough." },
  { speaker: "Kuro", portrait: KURO, text: "Grrrk. (The ink dragon disagrees.)" },
  { speaker: "Suzu", portrait: SUZU, side: "end", text: "See? Kuro says we keep going." },
]


function Preview() {
  const [ended, setEnded] = useState(0)
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-3">
      <DialogueBox lines={LINES} onEnd={() => setEnded((n) => n + 1)} className="w-full" />
      <p className="font-mono text-xs">
        Click the text or the arrow. Finished {ended} time{ended === 1 ? "" : "s"}.
      </p>
    </div>
  )
}


export default Preview
