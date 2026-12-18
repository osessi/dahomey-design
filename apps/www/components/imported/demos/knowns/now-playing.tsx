"use client";

/**
 * Now playing demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { NowPlaying } from "@/registry/dahomey/knowns/now-playing/now-playing";

export default function Demo() {
  const [playing, setPlaying] = useState(true);
  const [position, setPosition] = useState(74);
  const [volume, setVolume] = useState(0.7);
  return (
    <div className="grid w-[420px] place-items-center">
      <NowPlaying
        defaultExpanded
        track={{ title: "Port du soir", artist: "Les Lanternes", album: "Cotonou, 6 h", duration: 214, hue: 24 }}
        source="Bibliothèque"
        position={position}
        playing={playing}
        onPlayPause={() => setPlaying((p) => !p)}
        onSeek={setPosition}
        onNext={() => {}}
        onPrev={() => {}}
        volume={volume}
        onVolume={setVolume}
      />
    </div>
  );
}
