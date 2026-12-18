"use client"

/**
 * Clinician review demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import {
  ClinicianReview,
  type ReviewDecision,
} from "@/registry/dahomey/organui/clinician-review/clinician-review"

export function Example() {
  const [decision, setDecision] = useState<ReviewDecision>({
    status: "pending",
  })
  return (
    <ClinicianReview
      value={decision}
      onValueChange={setDecision}
      reviewer="Dr A. Bello"
      subject="Emergency department note, drafted by AI"
      className="w-full"
    />
  )
}

export default Example;
