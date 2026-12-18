"use client";

/**
 * Préchargement en pixels demo, from DavinciUI (https://www.davinciui.com).
 * Copyright (c) 2026 Manthan Sorkhade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PixelPreloader } from "@/registry/dahomey/davinciui/pixel-preloader";
import { PreloaderStage } from "./preloader-stage";

// DavinciUI's demo, on Dahomey's surfaces with the theme's primary, replayable inside its frame.
export default function Preview() {
  return (
    <div className="h-[450px] w-[720px]">
      <PreloaderStage>
        {(done) => <PixelPreloader duration={3200} accentColor="var(--primary)" backgroundColor="var(--surface-1)" foregroundColor="var(--foreground)" lockScroll={false} onComplete={done} />}
      </PreloaderStage>
    </div>
  );
}
