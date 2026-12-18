"use client"

/**
 * Scan viewer demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ScanViewer, ctWindowPresets } from "@/registry/dahomey/organui/scan-viewer/scan-viewer"
import { createHeadPhantom } from "@/registry/dahomey/organui/scan-viewer/head-phantom"

const phantom = createHeadPhantom()

export function Example() {
  return (
    <div className="flex w-full flex-col gap-3">
      <ScanViewer
        {...phantom}
        defaultSlice={15}
        defaultWindow={ctWindowPresets[0]}
        controls={false}
      />
      <p className="text-xs text-muted-foreground">
        A generated Shepp–Logan head phantom in Hounsfield units. No patient
        data or clinical validation.
      </p>
    </div>
  )
}

export default Example;
