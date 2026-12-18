"use client";

/**
 * Dot Bloom demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { DotBloom as Composition } from "@/registry/dahomey/snapcn/dot-bloom";

const props = {};

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={30} fps={30} settleFrame={29} title="Transition en trame de points" />;
}
