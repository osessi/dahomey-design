"use client";

/**
 * Coverflow Carousel demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { CoverflowCarouselItem } from "@/registry/dahomey/smoothui/coverflow-carousel";
import CoverflowCarousel from "@/registry/dahomey/smoothui/coverflow-carousel";

import { GALLERY_ART } from "./_gallery-art";

const ART = [
  GALLERY_ART.terraces,
  GALLERY_ART.cove,
  GALLERY_ART.glacier,
  GALLERY_ART.terracotta,
];

const items: CoverflowCarouselItem[] = ART.map(({ alt, src }) => ({
  alt,
  id: src,
  image: src,
}));

export default function CoverflowCarouselDemo() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12">
      <CoverflowCarousel autoplay autoplayDelay={4000} items={items} loop />
    </div>
  );
}
