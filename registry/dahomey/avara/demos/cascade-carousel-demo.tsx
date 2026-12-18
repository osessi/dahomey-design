"use client";

/**
 * Cascade Carousel, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CascadeCarousel } from "../blocks/CascadeCarouselBlock";

export default function CascadeCarouselDemo() {
  return (
    <div className="w-full">
      <div className="mx-auto w-full p-4 sm:p-6 md:p-8">
        <CascadeCarousel />
      </div>
    </div>
  );
}
