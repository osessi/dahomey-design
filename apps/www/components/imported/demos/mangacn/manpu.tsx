"use client";

/**
 * Manpu demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Manpu } from "@/registry/dahomey/mangacn/signature/manpu"

function Preview() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 text-4xl">
      <Manpu kind="anger" />
      <Manpu kind="sweat" />
      <Manpu kind="surprise" />
    </div>
  )
}


export default Preview
