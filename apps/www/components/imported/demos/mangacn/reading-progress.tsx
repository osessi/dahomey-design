"use client";

/**
 * Reading Progress demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ReadingProgress } from "@/registry/dahomey/mangacn/signature/reading-progress"

function RightToLeft() {
  return (
    <div data-reading="rtl" className="mx-auto grid w-full max-w-md gap-3">
      <ReadingProgress value={42} showValue valueText="Page 3 / 8" />
    </div>
  )
}


export default RightToLeft
