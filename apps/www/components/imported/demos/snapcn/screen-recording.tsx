"use client";

/**
 * Screen Recording demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { ScreenRecording as Composition } from "@/registry/dahomey/snapcn/screen-recording";

const props = {
    "src": "/demo-media/video/ganvie.mp4"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={139} fps={30} settleFrame={125} title="Enregistrement d'écran recadré et zoomé" />;
}
