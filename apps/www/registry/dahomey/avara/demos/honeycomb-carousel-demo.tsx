"use client";

/**
 * Honeycomb Carousel, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { HoneycombCarousel } from "../blocks/HoneycombCarouselBlock";

export default function HoneycombCarouselDemo() {
  return (
    <div className="w-full">
      <div className="mx-auto w-full p-4 sm:p-6 md:p-8">
        <HoneycombCarousel />
      </div>
    </div>
  );
}
