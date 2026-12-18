"use client";

/**
 * Tick tape demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useRef } from "react";
import { TickTape, type TickTapeHandle } from "@/registry/dahomey/hairline/tick-tape";
import "./_sounds";

export default function Demo() {
const tape = useRef<TickTapeHandle>(null);
// wherever your events arrive:
tape.current?.push({ value: 182, status: "ok", label: "GET /v1/orders · 200" });
  return (
    <div className="flex w-full flex-col items-center gap-4">
<TickTape ref={tape} title="API requests" />
    </div>
  );
}
