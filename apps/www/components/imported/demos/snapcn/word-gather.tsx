"use client";

/**
 * Word Gather demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { WordGather as Composition } from "@/registry/dahomey/snapcn/word-gather";

const props = {
    "text": "Chaque scène vous appartient."
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={49} fps={30} settleFrame={48} modeProp="mode" title="Mots qui se rassemblent en phrase" />;
}
