"use client";

/**
 * Action button demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ActionButton } from "@/registry/dahomey/hairline/action-button";
import { CloudUpload } from "lucide-react";
import "./_sounds";

import { stub } from "../stub";

const saveSettings = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<ActionButton
  icon={<CloudUpload size={14} />}
  labels={{
    idle: "Save changes",
    pending: "Saving...",
    success: "Saved!",
    error: "Failed",
  }}
  action={async () => {
    await saveSettings();
  }}
/>
    </div>
  );
}
