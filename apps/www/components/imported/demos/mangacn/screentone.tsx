"use client";

/**
 * Screentone demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Screentone } from "@/registry/dahomey/mangacn/signature/screentone"

function Fade() {
  return (
    <div className="flex w-full justify-center">
      <div className="grid w-full max-w-md gap-4 sm:grid-cols-2">
        <Screentone density={45} fade="top" className="h-24 border-ink" />
        <Screentone density={45} fade="end" className="h-24 border-ink" />
      </div>
    </div>
  )
}


export default Fade
