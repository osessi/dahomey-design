"use client";

/**
 * Live Kbd demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LiveKbd } from "@/registry/dahomey/uibrik/live-kbd/live-kbd";

export default function Preview() {
  return (
    <>
    <LiveKbd
      keys={["mod", "k"]}
      label="Search"
      listen
      preventDefault
      onTrigger={() => {}}
    />
    </>
  );
}
