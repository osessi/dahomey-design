"use client";

/**
 * Settings form demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SettingsForm } from "@/registry/dahomey/hairline/settings-form";
import "./_sounds";

import { stub } from "../stub";

const saveSettings = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<SettingsForm
  defaultValue={{ name: "Fernhill", digest: true }}
  sections={[
    { title: "Workspace", fields: [{ type: "text", name: "name", label: "Name" }] },
    { title: "Notifications", fields: [{ type: "toggle", name: "digest", label: "Weekly digest" }] },
  ]}
  onSave={(patch) => saveSettings(patch)}
/>
    </div>
  );
}
