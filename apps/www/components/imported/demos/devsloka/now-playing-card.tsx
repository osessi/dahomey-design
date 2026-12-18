"use client";

/**
 * Now Playing Card demo, from Devsloka UI (https://ui.devsloka.in).
 * Copyright (c) 2025 devsloka. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { NowPlayingCard } from "@/registry/dahomey/devsloka/ui/now-playing-card";

// Cover art: a photograph of the Ganvié lagoon.
function AlbumCover() {
  return <img src="/demo-media/photos/ganvie-lac.webp" alt="" className="size-full object-cover" />;
}

export default function NowPlayingCardDemo() {
  return (
    <NowPlayingCard
      artist="Koffi Mensah"
      title="Lagune au matin"
      cover={<AlbumCover />}
      duration={146}
      defaultElapsed={75}
    />
  );
}
