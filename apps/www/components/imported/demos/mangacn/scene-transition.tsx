"use client";

/**
 * Scene Transition demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import { useSceneTransition, type SceneTransitionVariant } from "@/registry/dahomey/mangacn/signature/scene-transition"
import { Button } from "@/registry/dahomey/mangacn/ui/button"

const SCENES = [
  { title: "Scene 1 · The studio", text: "A desk, a lamp, a blank page." },
  { title: "Scene 2 · The station", text: "The last train is late again." },
  { title: "Scene 3 · The rooftop", text: "The whole city, in screentone." },
]


function Stage({ variant, direction }: { variant: SceneTransitionVariant; direction: "reading" | "down" }) {
  const [scene, setScene] = useState(0)
  const { play, transition, playing } = useSceneTransition({ variant, direction, scope: "container", caption: variant === "ink" ? "Meanwhile…" : undefined })
  const s = SCENES[scene]
  return (
    <div className="grid gap-2">
      <div className="relative isolate grid h-48 place-items-center overflow-hidden border-ink-panel bg-background p-4 text-center">
        <div>
          <p className="font-letter text-2xl uppercase">{s.title}</p>
          <p>{s.text}</p>
        </div>
        {transition}
      </div>
      <Button variant="outline" className="min-h-11 sm:min-h-8" disabled={playing} onClick={() => play(() => setScene((n) => (n + 1) % SCENES.length))}>
        Next scene · {variant}, {direction}
      </Button>
    </div>
  )
}


function Preview() {
  return (
    <div className="flex w-full justify-center">
      <div className="w-full max-w-sm">
        <Stage variant="ink" direction="reading" />
      </div>
    </div>
  )
}


export default Preview
