"use client";

/**
 * Préchargement géométrique demo, from DavinciUI (https://www.davinciui.com).
 * Copyright (c) 2026 Manthan Sorkhade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GeometricPreloader } from "@/registry/dahomey/davinciui/geometric-preloader";
import { PreloaderStage } from "./preloader-stage";

// DavinciUI's demo, with the theme's primary as accent, replayable inside its frame.
export default function Preview() {
  return (
    <div className="h-[450px] w-[720px]">
      <PreloaderStage>{(done) => <GeometricPreloader accentColor="var(--primary)" backgroundColor="var(--surface-1)" foregroundColor="var(--foreground)" lockScroll={false} onComplete={done} />}</PreloaderStage>
    </div>
  );
}
