"use client";

/**
 * Clinical citation demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ClinicalCitation } from "@/registry/dahomey/organui/clinical-citation/clinical-citation"
import { aiCaseSources } from "./kit-ai-case"

export function Example() {
  const [, ecg, troponin] = aiCaseSources
  return (
    <p className="max-w-md text-sm leading-relaxed">
      Sinus rhythm without ST changes
      <ClinicalCitation source={ecg!} />, and high-sensitivity troponin below
      the 99th percentile on both samples
      <ClinicalCitation source={troponin!} />.
    </p>
  )
}

export default Example;
