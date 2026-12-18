"use client";

/**
 * Sky Lockup demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer, ROSETTE_LOGO } from "./snapcn-player";
import { SkyLockup as Composition } from "@/registry/dahomey/snapcn/sky-lockup";

const props = {
    "before": "vos animations",
    "after": "en une installation",
    "wordmark": "Lagune",
    "logo": ROSETTE_LOGO
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={57} fps={30} settleFrame={56} title="Promesse qui se défait en logo" />;
}
