"use client";

/**
 * Chronologie demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Timeline,
  TimelineDescription,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from "@/registry/dahomey/vipui/ui/timeline";

function TimelineDemo() {
  return (
    <Timeline
      aria-label="Project activity"
      className="max-w-md rounded-xl border border-border bg-card p-4 sm:p-5"
    >
      <TimelineItem status="latest">
        <TimelineTitle>Design approved</TimelineTitle>
        <TimelineTime dateTime="2025-10-18T14:30:00Z">
          October 18, 2:30 PM UTC
        </TimelineTime>
        <TimelineDescription>
          Final layouts approved for the release.
        </TimelineDescription>
      </TimelineItem>
      <TimelineItem>
        <TimelineTitle>Feedback addressed</TimelineTitle>
        <TimelineTime dateTime="2025-10-17T09:00:00Z">
          October 17, 9:00 AM UTC
        </TimelineTime>
        <TimelineDescription>
          Navigation and keyboard focus states updated.
        </TimelineDescription>
      </TimelineItem>
      <TimelineItem>
        <TimelineTitle>Review requested</TimelineTitle>
        <TimelineTime dateTime="2025-10-15T16:00:00Z">
          October 15, 4:00 PM UTC
        </TimelineTime>
      </TimelineItem>
    </Timeline>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Chronologie</h2>
      <TimelineDemo />
    </>
  );
}
