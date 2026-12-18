"use client";

/**
 * Search Typing demo, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SnapPlayer } from "./snapcn-player";
import { SearchTyping as Composition } from "@/registry/dahomey/snapcn/search-typing";

const props = {
    "text": "Comment rendre ma démo de produit vraiment soignée ?"
  };

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={420} fps={60} settleFrame={403} modeProp="mode" title="Recherche qui s'écrit" />;
}
