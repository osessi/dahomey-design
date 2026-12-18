"use client";

/**
 * Curved Carousel, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CurvedCarousel } from "../blocks/CurvedCarouselBlock";

export default function CurvedCarouselDemo({
  variant = "arc-sweep",
  color = "primary",
}: {
  variant?: "arc-sweep" | "infinite-marquee";
  color?: string;
}) {
  return (
    <div className="w-full">
      <div className="mx-auto w-full p-4 sm:p-6 md:p-8">
        <CurvedCarousel variant={variant} color={color} className="w-full" />
      </div>
    </div>
  );
}
