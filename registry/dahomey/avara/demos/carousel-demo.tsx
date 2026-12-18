"use client";

/**
 * Carousel, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type React from "react";
import {
  FluidGlassSlider,
  HeroCarousel,
  ImageCarousel,
  RadialCarousel,
} from "../carousel";

type CarouselType = "image" | "hero" | "fluid" | "radial";

const sampleImages = [
  "/demo-media/render-fa-sign.webp",
  "/demo-media/render-bot-kinetic.webp",
  "/demo-media/render-bot-monitor.webp",
];

const sampleSlides = [
  {
    img: "/demo-media/render-fa-sign.webp",
    title: "Tropical Paradise",
    des: "Discover pristine beaches and crystal-clear waters.",
  },
  {
    img: "/demo-media/render-bot-kinetic.webp",
    title: "Peak Adventures",
    des: "Challenge yourself with epic mountain trails.",
  },
  {
    img: "/demo-media/render-bot-monitor.webp",
    title: "Mountain Retreat",
    des: "Escape to the serene heights and breathe fresh air.",
  },
];

export default function CarouselDemo({
  carouselType = "image",
}: {
  carouselType?: CarouselType;
}) {
  return (
    <div className="w-full">
      {carouselType === "image" && (
        <Stage>
          <ImageCarousel images={sampleImages} autoPlay={true} autoPlayInterval={3000} />
        </Stage>
      )}

      {carouselType === "hero" && <HeroCarousel slides={sampleSlides} autoPlay={true} />}

      {carouselType === "fluid" && <FluidGlassSlider className="w-full" />}

      {carouselType === "radial" && <RadialCarousel autoPlay={true} autoPlayInterval={3500} />}
    </div>
  );
}

/** Soft stone stage so a white, shadowed carousel reads in the preview. */
function Stage({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full p-4 sm:p-6 md:p-8">
      {children}
    </div>
  );
}
