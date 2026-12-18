"use client";

/**
 * Music Player, from karaUI (https://karaui.kamisama-v0.my.id).
 * Copyright (c) 2026 Saurabh Chauhan (beUI, original work), Copyright (c) 2026 kara (karaUI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MusicPlayer, type MusicTrack } from "../../motion/music-player";

const TRACKS: MusicTrack[] = [
  { id: "t1", title: "Glass Harbor", artist: "Northern Lines", album: "Low Tide", duration: 214 },
  { id: "t2", title: "Paper Satellites", artist: "Nadia Houngbo", album: "Orbitals", duration: 187 },
  { id: "t3", title: "Late Bloom", artist: "The Quiet Hours", album: "Fieldnotes", duration: 242 },
  { id: "t4", title: "Neon Rain", artist: "Koffi & Yao", album: "City Hum", duration: 199 },
  { id: "t5", title: "Slow Orbit", artist: "Fifamè Dossou", album: "Driftwood", duration: 228 },
];

export function MusicPlayerPreview() {
  return (
    <div className="flex w-full justify-center py-2">
      <MusicPlayer tracks={TRACKS} />
    </div>
  );
}
