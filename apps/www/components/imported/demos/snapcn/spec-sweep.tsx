"use client";

/**
 * Spec Sweep demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { SpecSweep as Composition } from "@/registry/dahomey/snapcn/spec-sweep";

const props = {
    "lead": "Tournez",
    "highlight": "un film de lancement",
    "connector": "en",
    "tail": "20 minutes"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={75} fps={30} settleFrame={74} modeProp="mode" title="Promesse soulignée en balayage" />;
}
