"use client";

/**
 * Hello Zoom demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { HelloZoom as Composition } from "@/registry/dahomey/snapcn/hello-zoom";

const props = {
    "words": [
      "Cotonou",
      "Ouidah",
      "Abomey",
      "Porto-Novo",
      "Ganvié",
      "Parakou",
      "Bohicon"
    ],
    "lead": "Bonjour",
    "rest": "Lagune.",
    "nextWord": "bienvenue"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={75} fps={30} settleFrame={74} themeProps={{"inkColor":"foreground","paperColor":"background"}} title="Bonjour, puis plongée dans les lettres" />;
}
