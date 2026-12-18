"use client";

/**
 * RankingField demo, from Ghost UI (https://ghost-ui.com).
 * Copyright (c) 2026 Ghost UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import { Field } from "@/registry/dahomey/ghostui/ui/field"
import { RankingField, type RankingOption } from "@/registry/dahomey/ghostui/ui/ranking-field"

const initialOptions: RankingOption[] = [
  { id: "sources", label: "Cite sources" },
  { id: "workspace", label: "Use workspace context" },
  { id: "approval", label: "Ask before taking action" },
];


function SortableListDemo() {
  const [value, setValue] = useState(initialOptions.map((option) => option.id));
  return (
    <Field.Root fullWidth>
      <Field.Label>Rank your assistant’s priorities</Field.Label>
      <RankingField options={initialOptions} value={value} onValueChange={(next) => setValue([...next])} aria-label="Assistant priorities" />
    </Field.Root>
  );
}


export default SortableListDemo
