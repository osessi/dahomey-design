"use client";

/**
 * Inline edit demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { InlineEdit } from "@/registry/dahomey/hairline/inline-edit";
import "./_sounds";

import { stub } from "../stub";

const renameProject = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<h1 className="text-2xl font-semibold">
  <InlineEdit label="Project name" defaultValue="Relay web" onSave={(name) => renameProject(name)} />
</h1>
    </div>
  );
}
