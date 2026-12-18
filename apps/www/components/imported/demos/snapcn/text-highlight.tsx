"use client";

/**
 * Text Highlight demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { TextHighlight as Composition } from "@/registry/dahomey/snapcn/text-highlight";

const props = {
    "before": "Propulsé par ",
    "highlight": "Lagune",
    "after": "",
    "preset": "marker"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={56} fps={30} settleFrame={55} title="Mot surligné, souligné ou barré" />;
}
