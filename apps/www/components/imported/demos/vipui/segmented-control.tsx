"use client";

/**
 * Contrôle segmenté demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/registry/dahomey/vipui/ui/segmented-control";

function SegmentedControlDemo() {
  return (
    <SegmentedControl aria-label="Project view" defaultValue="board">
      <SegmentedControlItem value="board">Board</SegmentedControlItem>
      <SegmentedControlItem value="list">List</SegmentedControlItem>
      <SegmentedControlItem value="timeline">Timeline</SegmentedControlItem>
    </SegmentedControl>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Contrôle segmenté</h2>
      <SegmentedControlDemo />
    </>
  );
}
