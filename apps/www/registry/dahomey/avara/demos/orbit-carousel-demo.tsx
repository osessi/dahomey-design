"use client";

/**
 * Orbit Carousel, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OrbitCarousel } from "../blocks/OrbitCarouselBlock";

export default function OrbitCarouselDemo() {
  return (
    <div className="w-full">
      <div className="mx-auto w-full p-4 sm:p-6 md:p-8">
        <OrbitCarousel />
      </div>
    </div>
  );
}
