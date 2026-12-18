"use client";

/**
 * Checkbox Group (Base UI) demo, from Fluid Functionalism (https://www.fluidfunctionalism.com).
 * Copyright (c) 2026 Micka Touillaud. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The checkbox-group demo of Fluid Functionalism's docs (app/docs/checkbox-group/page.tsx): the same four-row
// list with the first row checked, its labels in French.
import { useState } from "react";
import { CheckboxGroup, CheckboxItem } from "@/registry/dahomey/fluidfunctionalism/checkbox-group";

const items = ["Pommes", "Bananes", "Cerises", "Dattes"];

export default function CheckboxGroupDemo() {
  const [checked, setChecked] = useState<Set<number>>(new Set([0]));
  return (
    <CheckboxGroup checkedIndices={checked}>
      {items.map((label, i) => (
        <CheckboxItem
          key={label}
          index={i}
          label={label}
          checked={checked.has(i)}
          onToggle={() => {
            setChecked((prev) => {
              const next = new Set(prev);
              if (next.has(i)) next.delete(i);
              else next.add(i);
              return next;
            });
          }}
        />
      ))}
    </CheckboxGroup>
  );
}
