"use client";

/**
 * Progress Dots demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ProgressDots } from "@/registry/dahomey/uibrik/progress-dots/progress-dots";

export default function Preview() {
  return (
    <>
    <ProgressDots
      variant="dots"
      orientation="horizontal"
      steps={["Welcome", "Connect", "Invite team", "Launch"]}
      duration={4}
      autoplay
      loop
      expand="hover"
      showControl
      pauseOnHover
      dotSize={6}
      activeWidth={24}
      gap={6}
      defaultPaused={false}
      defaultIndex={0}
      label="Steps"
      onComplete={() => {}}
    />
    </>
  );
}
