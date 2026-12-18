"use client";

/**
 * Carousel 3D (Motion), from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  type CarouselItem,
  ThreeDCarousel,
  type ThreeDCarouselProps,
} from "../blocks/motion/ThreeDCarouselBlock";
import { accentStyle } from "../lib/accent";

const sampleItems: CarouselItem[] = [
  {
    id: "c1",
    category: "Nature",
    title: "Misty Pine Forest",
    description:
      "Early morning fog weaving through dense evergreen woodland trees.",
    image:
      "/demo-media/render-bot-cube.webp",
  },
  {
    id: "c2",
    category: "Wilderness",
    title: "Lush River Valley",
    description:
      "Sunbeams streaming through valley clouds onto pristine forest waters.",
    image:
      "/demo-media/render-speaker.webp",
  },
  {
    id: "c3",
    category: "Landscape",
    title: "Autumn Woodland Path",
    description:
      "Vibrant golden foliage covering quiet forest trails in peak autumn.",
    image:
      "/demo-media/render-mask.webp",
  },
  {
    id: "c4",
    category: "Sanctuary",
    title: "Cascading Mountain Falls",
    description:
      "Fresh mountain spring water cascading through untouched wilderness slopes.",
    image:
      "/demo-media/render-cowrie.webp",
  },
  {
    id: "c5",
    category: "Expedition",
    title: "Emerald Mountain Peak",
    description:
      "Panoramic views of majestic mountain ridges rising into crisp morning skies.",
    image:
      "/demo-media/render-bell.webp",
  },
];

export default function Carousel3DMotionDemo({
  autoPlay = true,
  autoPlayInterval = 4000,
  showArrows = true,
  showDots = true,
  color = "primary",
}: Pick<
  ThreeDCarouselProps,
  "autoPlay" | "autoPlayInterval" | "showArrows" | "showDots"
> & {
  /** Accent from the gallery's colour picker. */
  color?: string;
}) {
  return (
    // ThreeDCarousel is already written against --primary (active ring, tag
    // pill, arrows, dots), so repointing the token here recolours all of it.
    <div
      style={accentStyle(color)}
      className="mx-auto relative flex min-h-[600px] w-full items-center justify-center overflow-hidden px-4 py-8 sm:py-12 md:px-8"
    >
      {/* Subtle Ambient Backglow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-primary/5 dark:bg-primary/10 blur-[140px] rounded-full pointer-events-none" />

      <div className="w-full max-w-6xl mx-auto relative z-10">
        <ThreeDCarousel
          key={`${autoPlay}-${autoPlayInterval}-${sampleItems.length}`}
          items={sampleItems}
          autoPlay={autoPlay}
          autoPlayInterval={autoPlayInterval}
          showArrows={showArrows}
          showDots={showDots}
        />
      </div>
    </div>
  );
}
