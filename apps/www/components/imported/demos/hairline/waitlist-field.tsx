"use client";

/**
 * Waitlist field demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { WaitlistField } from "@/registry/dahomey/hairline/waitlist-field";
import "./_sounds";

import { stub } from "../stub";

const joinWaitlist = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<WaitlistField onSubmit={(email) => joinWaitlist(email)} />
    </div>
  );
}
