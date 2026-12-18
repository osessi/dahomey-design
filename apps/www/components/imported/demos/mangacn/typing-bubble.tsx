"use client";

/**
 * Typing Bubble demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from "react"
import { TypingBubble } from "@/registry/dahomey/mangacn/signature/typing-bubble"
import { Button } from "@/registry/dahomey/mangacn/ui/button"

const REPLY = "Almost! Two pages still need their tones. I'll send them tonight."

/** Dots for a while, then the text types itself. */
function Delayed({ text, delay, ...props }: { text: string; delay: number } & Omit<React.ComponentProps<typeof TypingBubble>, "text">) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), delay)
    return () => window.clearTimeout(id)
  }, [delay])
  return <TypingBubble text={ready ? text : ""} {...props} />
}


function Speaker({ children }: { children: React.ReactNode }) {
  return <span className="px-2 font-letter text-sm tracking-wide uppercase">{children}</span>
}


function Preview() {
  const [run, setRun] = useState(0)
  return (
    <div className="flex flex-col items-center gap-6">
      <div key={run} className="flex flex-col items-center gap-1">
        <Delayed text={REPLY} delay={1200} tail="bottom" tailAlign="end" />
        <Speaker>Mika</Speaker>
      </div>
      <Button variant="outline" className="min-h-11 sm:min-h-8" onClick={() => setRun((n) => n + 1)}>
        Replay
      </Button>
    </div>
  )
}


export default Preview
