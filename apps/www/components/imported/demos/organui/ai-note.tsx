"use client";

/**
 * AI note demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AiNote } from "@/registry/dahomey/organui/ai-note/ai-note"
import { aiCaseNote, aiCaseSources } from "./kit-ai-case"

export function Example() {
  return <AiNote sections={aiCaseNote} sources={aiCaseSources} />
}

export default Example;
