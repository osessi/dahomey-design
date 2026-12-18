"use client";

/**
 * Bloom Lockup demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer, ROSETTE_LOGO } from "./snapcn-player";
import { BloomLockup as Composition } from "@/registry/dahomey/snapcn/bloom-lockup";

const props = {
    "wordmark": "Lagune",
    "tagline": "lagune.example",
    "logo": ROSETTE_LOGO
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={120} fps={30} settleFrame={111} title="Logo sur un mur de réalisations" />;
}
