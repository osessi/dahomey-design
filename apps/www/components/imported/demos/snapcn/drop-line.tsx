"use client";

/**
 * Drop Line demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { DropLine as Composition } from "@/registry/dahomey/snapcn/drop-line";

const props = {
    "words": "puis, sort, le, film"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={38} fps={30} settleFrame={37} modeProp="mode" title="Mots coupés puis chute du dernier" />;
}
