"use client";

/**
 * Button Press demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { ButtonPress as Composition } from "@/registry/dahomey/snapcn/button-press";

const props = {
    "label": "Déployer",
    "pending": "Déploiement…",
    "done": "Déployé"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={126} fps={30} settleFrame={107} modeProp="mode" title="Curseur qui clique un bouton d'action" />;
}
