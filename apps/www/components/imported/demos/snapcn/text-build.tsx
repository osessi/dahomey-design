"use client";

/**
 * Text Build demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { TextBuild as Composition } from "@/registry/dahomey/snapcn/text-build";

const props = {
    "text": "Concevoir. Tester. Livrer. Recommencer."
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={75} fps={30} settleFrame={49} themeProps={{"color":"foreground"}} title="Phrase construite mot à mot" />;
}
