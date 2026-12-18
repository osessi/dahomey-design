"use client";

/**
 * Split button demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SplitButton } from "@/registry/dahomey/hairline/split-button";
import "./_sounds";

import { stub } from "../stub";

const save = stub();
const saveDraft = stub();
const exportBackup = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<SplitButton
  label="Save changes"
  onClick={() => save()}
  menuItems={[
    { id: "save-draft", label: "Save as draft", onSelect: () => saveDraft() },
    { id: "export", label: "Export backup", onSelect: () => exportBackup() },
  ]}
/>
    </div>
  );
}
