"use client"

/**
 * Dermatome map demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import {
  DermatomeMap,
  type DermatomeId,
} from "@/registry/dahomey/organui/dermatome-map/dermatome-map"

export function Example() {
  const [selectedId, setSelectedId] = useState<DermatomeId | null>("C6")
  return (
    <div className="flex w-full flex-col gap-3">
      <DermatomeMap selectedId={selectedId} onSelectionChange={setSelectedId} />
      <p className="text-xs text-muted-foreground">
        A simplified, original illustration. Dermatomes overlap and vary between
        people and between published charts; this is not a clinical tool.
      </p>
    </div>
  )
}

export default Example;
