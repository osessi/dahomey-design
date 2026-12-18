"use client";

/**
 * AI disclaimer demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AiDisclaimer } from "@/registry/dahomey/organui/ai-disclaimer/ai-disclaimer"

export function Example() {
  return (
    <AiDisclaimer model="Example model" generatedAt="2026-10-21T09:30:00Z" />
  )
}

export default Example;
