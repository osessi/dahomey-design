"use client";

/**
 * Cron input demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CronInput } from "@/registry/dahomey/hairline/cron-input";
import "./_sounds";

import { stub } from "../stub";

const setSchedule = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<CronInput
  defaultValue="0 9 * * 1-5"
  onValueChange={(expression) => setSchedule(expression)}
/>
    </div>
  );
}
