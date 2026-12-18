"use client";

/**
 * Date segmentée demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { parseDate } from "@internationalized/date";
import { DateField } from "@/registry/dahomey/vipui/ui/date-field";

function DateFieldDemo() {
  return (
    <DateField
      label="Delivery date"
      defaultValue={parseDate("2026-06-15")}
      className="w-full max-w-xs"
    />
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Date segmentée</h2>
      <DateFieldDemo />
    </>
  );
}
