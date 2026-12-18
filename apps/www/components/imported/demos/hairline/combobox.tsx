"use client";

/**
 * Combobox demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Combobox } from "@/registry/dahomey/hairline/combobox";
import "./_sounds";

import { stub } from "../stub";

const assign = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Combobox
  label="Assignee"
  placeholder="Assign"
  search={async (q, { signal }) => {
    const res = await fetch(`/api/people?q=${encodeURIComponent(q)}`, { signal });
    return res.json(); // [{ value, label, description?, image? }]
  }}
  onValueChange={(person) => assign(person?.value ?? null)}
/>
    </div>
  );
}
