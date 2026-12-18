"use client";

/**
 * Event Feed demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EventFeed } from "@/registry/dahomey/uibrik/event-feed/event-feed";

export default function Preview() {
  return (
    <>
    <EventFeed
      title="Payments"
      interval={2.4}
      visible={4}
    />
    </>
  );
}
