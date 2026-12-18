"use client";

/**
 * Clinical sources demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ClinicalSources } from "@/registry/dahomey/organui/clinical-sources/clinical-sources"
import { aiCaseSources } from "./kit-ai-case"

export function Example() {
  return (
    <div className="w-full max-w-md">
      <ClinicalSources sources={aiCaseSources} defaultOpen />
    </div>
  )
}

export default Example;
