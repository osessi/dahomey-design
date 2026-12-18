"use client";

/**
 * Burst demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Burst } from "@/registry/dahomey/mangacn/signature/burst"

function Preview() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-10 py-4">
      <Burst className="text-2xl">NEW!</Burst>
      <Burst variant="accent" animated="always" seed={3} className="text-3xl">
        -50%
      </Burst>
    </div>
  )
}


export default Preview
