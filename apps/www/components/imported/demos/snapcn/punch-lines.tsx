"use client";

/**
 * Punch Lines demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { PunchLines as Composition } from "@/registry/dahomey/snapcn/punch-lines";

const props = {
    "script": "Des scènes prêtes / pour vos vidéos. | Une commande. Elle est à vous. | Lagune."
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={144} fps={30} settleFrame={143} modeProp="mode" themeProps={{"ground":"background","ink":"foreground","accentColor":"primary"}} title="Phrases chocs en cartons" />;
}
