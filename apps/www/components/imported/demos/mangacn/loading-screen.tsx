"use client";

/**
 * Loading Screen demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from "react"
import { LoadingScreen } from "@/registry/dahomey/mangacn/signature/loading-screen"
import { Button } from "@/registry/dahomey/mangacn/ui/button"

function Preview() {
  const [progress, setProgress] = useState(0)
  const [full, setFull] = useState(false)

  useEffect(() => {
    const id = setInterval(() => setProgress((p) => (p >= 100 ? 0 : p + 10)), 500)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!full) return
    const id = setTimeout(() => setFull(false), 2000)
    return () => clearTimeout(id)
  }, [full])

  return (
    <div className="mx-auto grid w-full max-w-sm justify-items-center gap-4">
      <div className="relative h-72 w-full ink-case-inner">
        <LoadingScreen progress={progress} message="Loading chapter 12…" />
      </div>
      <Button className="min-h-11 sm:min-h-8" onClick={() => setFull(true)} disabled={full}>
        Show fullscreen for 2 s
      </Button>
      {full && <LoadingScreen fullscreen message="Hold on, it is coming." progress={progress} />}
    </div>
  )
}


export default Preview
