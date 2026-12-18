"use client";

/**
 * Speed Lines demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SpeedLines } from "@/registry/dahomey/mangacn/signature/speed-lines"

function Hit() {
  return (
    <div className="flex w-full justify-center">
      <SpeedLines animated className="grid h-56 w-full max-w-md place-items-center border-ink-panel">
        <span aria-hidden className="font-sfx text-6xl">
          ドン!
        </span>
      </SpeedLines>
    </div>
  )
}


export default Hit
