"use client"

/**
 * ECG trace demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMemo } from "react"
import { EcgTrace, syntheticEcgStream } from "@/registry/dahomey/organui/ecg-trace/ecg-trace"

export function Example() {
  const stream = useMemo(() => syntheticEcgStream(), [])
  return (
    <div className="flex w-full flex-col gap-3">
      <EcgTrace stream={stream} />
      <p className="text-xs text-muted-foreground">
        Original synthetic sinus rhythm generated in the browser. No patient
        data or clinical validation.
      </p>
    </div>
  )
}

export default Example;
