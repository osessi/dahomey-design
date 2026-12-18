"use client";

/**
 * Vidéo dans les lettres demo, from DavinciUI (https://www.davinciui.com).
 * Copyright (c) 2026 Manthan Sorkhade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TextVideoMask } from "@/registry/dahomey/davinciui/text-video-mask";

// The usage DavinciUI's docs give for it, with Dahomey's Ganvié footage.
export default function Preview() {
  return (
    <div className="absolute inset-0">
      <TextVideoMask
        text="GANVIÉ."
        src="/demo-media/video/ganvie.mp4"
        videoFit="cover"
        positionX={20}
        positionY={30}
        horizontalPadding={0}
        backgroundColor="var(--background)"
        fallbackColor="var(--foreground)"
        className="h-full w-full"
      />
    </div>
  );
}
