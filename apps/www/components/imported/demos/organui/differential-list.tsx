"use client";

/**
 * Differential list demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DifferentialList } from "@/registry/dahomey/organui/differential-list/differential-list"
import { aiCaseDifferential } from "./kit-ai-case"

export function Example() {
  return <DifferentialList items={aiCaseDifferential} />
}

export default Example;
