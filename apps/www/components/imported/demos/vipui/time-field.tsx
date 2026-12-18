"use client";

/**
 * Heure segmentée demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Time } from "@internationalized/date";
import { TimeField } from "@/registry/dahomey/vipui/ui/time-field";

function TimeFieldDemo() {
  return (
    <TimeField
      label="Meeting time"
      defaultValue={new Time(9, 30)}
      className="w-full max-w-xs"
    />
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Heure segmentée</h2>
      <TimeFieldDemo />
    </>
  );
}
