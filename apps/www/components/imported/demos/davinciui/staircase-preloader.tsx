"use client";

/**
 * Rideau en escalier demo, from DavinciUI (https://www.davinciui.com).
 * Copyright (c) 2026 Manthan Sorkhade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StaircasePreloader } from "@/registry/dahomey/davinciui/staircase-preloader";
import { PreloaderStage } from "./preloader-stage";

// DavinciUI's demo (/demo/staircase-preloader), in the theme's primary, replayable inside its frame.
export default function Preview() {
  return (
    <div className="h-[450px] w-[720px]">
      <PreloaderStage>{(done) => <StaircasePreloader color="var(--primary)" text="LAGUNE" lockScroll={false} holdDuration={500} onComplete={done} />}</PreloaderStage>
    </div>
  );
}
