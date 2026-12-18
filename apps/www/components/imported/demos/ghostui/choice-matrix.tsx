"use client";

/**
 * ChoiceMatrix demo, from Ghost UI (https://ghost-ui.com).
 * Copyright (c) 2026 Ghost UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import { ChoiceMatrix, type ChoiceMatrixRadioValue } from "@/registry/dahomey/ghostui/ui/choice-matrix"
import { Field } from "@/registry/dahomey/ghostui/ui/field"

const columns = [
  { id: "hard", label: "Hard" },
  { id: "neutral", label: "Neutral" },
  { id: "easy", label: "Easy" },
] as const;

const rows = [
  { id: "navigation", label: "Navigation" },
  { id: "search", label: "Search" },
  { id: "sharing", label: "Sharing" },
] as const;

function RadioRowsDemo() {
  const [value, setValue] = useState<ChoiceMatrixRadioValue>({ navigation: "easy", search: "easy", sharing: "neutral" });
  return <Field.Root fullWidth data-preview-wide>
    <Field.Label>How easy is each feature to use?</Field.Label>
    <ChoiceMatrix selection="radio" columns={columns} rows={rows} value={value} onValueChange={setValue} aria-label="Ease of use by feature" />
  </Field.Root>;
}


export default RadioRowsDemo
