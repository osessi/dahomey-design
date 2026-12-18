"use client";

/**
 * Stamp demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Stamp } from "@/registry/dahomey/mangacn/signature/stamp"

function Preview() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-12 py-6">
      <Stamp>Approved</Stamp>
      <Stamp rotate={6} className="text-3xl">
        Sold out
      </Stamp>
      <Stamp orientation="vertical" rotate={-4}>
        完了
      </Stamp>
    </div>
  )
}


export default Preview
