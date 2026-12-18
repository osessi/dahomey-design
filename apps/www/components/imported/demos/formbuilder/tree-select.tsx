"use client";

/**
 * Sélecteur arborescent demo, from Form Builder (https://www.shadcn-form.com).
 * Copyright (c) 2025 Hasan Harman. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { type TreeOption, TreeSelect } from "@/registry/dahomey/formbuilder/tree-select";

const options: TreeOption[] = [
  { id: "atlantique", label: "Atlantique", children: [{ id: "cotonou", label: "Cotonou" }, { id: "ouidah", label: "Ouidah" }] },
  { id: "oueme", label: "Ouémé", children: [{ id: "porto-novo", label: "Porto-Novo" }, { id: "adjohoun", label: "Adjohoun" }] },
  { id: "zou", label: "Zou", children: [{ id: "abomey", label: "Abomey" }, { id: "bohicon", label: "Bohicon" }] },
];

export default function Demo() {
  const [value, setValue] = React.useState<string[]>(["ouidah"]);
  return (
    <div className="w-full max-w-xs">
      <TreeSelect options={options} value={value} onChange={setValue} />
    </div>
  );
}
