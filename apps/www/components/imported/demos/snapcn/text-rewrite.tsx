"use client";

/**
 * Text Rewrite demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer, ROSETTE_PATH } from "./snapcn-player";
import { TextRewrite as Composition } from "@/registry/dahomey/snapcn/text-rewrite";

const props = {
    "headline": "Ou ajoutez simplement le registre",
    "append": "Dahomey",
    "glow": false,
    "markPath": ROSETTE_PATH
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={102} fps={30} settleFrame={90} modeProp="mode" title="Ligne qui se réécrit" />;
}
