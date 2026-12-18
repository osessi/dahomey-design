"use client";

/**
 * FillInTheBlank demo, from Ghost UI (https://ghost-ui.com).
 * Copyright (c) 2026 Ghost UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FillInTheBlank, type FillInTheBlankPart } from "@/registry/dahomey/ghostui/ui/fill-in-the-blank"

const parts: FillInTheBlankPart[] = [
  { type: "text", text: "An acceptance criterion links a user" },
  { type: "slot", id: "action", kind: "typed", label: "Action" },
  { type: "text", text: "to an observable" },
  { type: "slot", id: "outcome", kind: "typed", label: "Outcome" },
  { type: "text", text: "." },
];


function TypedBlanksDemo() {
  return <FillInTheBlank parts={parts} defaultValues={{ action: "action" }} aria-label="Complete the acceptance criterion" />;
}


export default TypedBlanksDemo
