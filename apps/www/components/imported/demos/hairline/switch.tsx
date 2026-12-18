"use client";

/**
 * Switch demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Switch } from "@/registry/dahomey/hairline/switch";
import "./_sounds";

import { stub } from "../stub";

const saveSetting = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Switch
  label="Weekly digest"
  description="A summary every Monday."
  labelPosition="start"
  defaultChecked
  onCheckedChange={(on) => saveSetting("digest", on)}
/>
    </div>
  );
}
