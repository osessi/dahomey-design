"use client";

/**
 * Video player demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: a short film made from CC0 photographs of Ganvié (Wikimedia Commons), with French captions.
import { VideoPlayer } from "@/registry/dahomey/hairline/video-player";
import "./_sounds";

export default function Demo() {
  return (
    <div className="w-[560px] max-w-full">
      <VideoPlayer
        src="/demo-media/video/ganvie.mp4"
        poster="/demo-media/video/ganvie-poster.webp"
        chapters={[
          { time: 0, title: "La cité lacustre" },
          { time: 4.2, title: "En pirogue" },
          { time: 8.4, title: "Le lac" },
        ]}
        captionSrc="/demo-media/video/ganvie.vtt"
      />
    </div>
  );
}
