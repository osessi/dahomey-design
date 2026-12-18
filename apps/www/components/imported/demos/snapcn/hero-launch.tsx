"use client";

/**
 * Product Hero demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { HeroLaunch as Composition } from "@/registry/dahomey/snapcn/hero-launch";

const props = {
    "heading": "npx shadcn add @dahomey"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={170} fps={30} settleFrame={169} title="Héros de lancement de produit" />;
}
