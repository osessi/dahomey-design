"use client";

/**
 * Sfx demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Sfx } from "@/registry/dahomey/mangacn/signature/sfx"

function Preview() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-10 py-6">
      <Sfx size="xl">ドン</Sfx>
      <Sfx size="lg" rotate={8} variant="outline">BAM!</Sfx>
      <Sfx size="md" rotate={-14}>ザッ</Sfx>
    </div>
  )
}


export default Preview
