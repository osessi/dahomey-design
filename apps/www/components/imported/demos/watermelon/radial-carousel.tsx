"use client";

/**
 * Radial Carousel (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RadialCarousel } from "@/registry/dahomey/watermelon/radial-carousel";

const demo_images = [
    { id: 1, url: '/demo-media/render-cowrie.webp', title: 'Mountain Lake' },
    { id: 2, url: '/demo-media/render-speaker.webp', title: 'Yosemite' },
    { id: 3, url: '/demo-media/render-jar.webp', title: 'Misty Forest' },
    { id: 4, url: '/demo-media/render-padlock.webp', title: 'Sunlight Forest' },
    { id: 5, url: '/demo-media/render-mouse.webp', title: 'Grasslands' },
    { id: 6, url: '/demo-media/render-jar.webp', title: 'Deer in Field' },
    { id: 7, url: '/demo-media/render-trophy.webp', title: 'Autumn Road' },
    { id: 8, url: '/demo-media/render-cup.webp', title: 'Hills' },
    { id: 9, url: '/demo-media/render-djembe.webp', title: 'Morning mist' },
    { id: 10, url: '/demo-media/render-trophy.webp', title: 'Waterfall' },
    { id: 11, url: '/demo-media/render-magnifier.webp', title: 'Snowy Peak' },
    { id: 12, url: '/demo-media/render-padlock.webp', title: 'Culinary' },
];

function RadialCarouselDemo() {
    return (
        <div className="sm:h-[650px] h-[500px] w-full flex flex-col items-center justify-center">
            <RadialCarousel
                items={demo_images}
                radius={250}
                thumbnailSize={110}
                centerSize={350}
            />
        </div>
    );
};

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="radial-carousel">
      <RadialCarouselDemo />
    </ScopedLayoutGroup>
  );
}
