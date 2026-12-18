"use client";

/**
 * Hero Carousel, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { HeroCarousel, type HeroSlide } from "../blocks/HeroCarouselBlock";
import { resolveAccent } from "../lib/accent";

const SLIDES: HeroSlide[] = [
  {
    image: "/demo-media/render-bot-cube.webp",
    alt: "Snowy summits catching dawn light over low cloud",
    title: "Dawn on the crater's edge",
    description: "An early start gets you to the edge as colour floods the valley. Hot coffee waits up top.",
    heading: (
      <>
        Watch the dawn
        <br />
        from the summit
      </>
    ),
  },
  {
    image: "/demo-media/render-envelope.webp",
    alt: "Mist drifting across dark ridgelines and forest",
    title: "A misty hike along the crest",
    description: "A six-kilometre trail along the backbone of the range. Firm footing, no climbing.",
    heading: (
      <>
        Hike the crest
        <br />
        before the crowds arrive
      </>
    ),
  },
  {
    image: "/demo-media/render-headphones.webp",
    alt: "A highway winding between red canyon walls toward distant peaks",
    title: "Canyon off-road run",
    description: "Ride an open-top jeep down the gorge until the pavement gives way to dirt track.",
    heading: (
      <>
        Follow the gorge
        <br />
        until the asphalt runs out
      </>
    ),
    position: "center 60%",
  },
  {
    image: "/demo-media/render-rocket.webp",
    alt: "Snow-capped peaks beneath a sky full of stars",
    title: "Night sky from camp",
    description: "After dark the whole trip goes still. Warm blankets, a camp stove and no glow for miles.",
    heading: (
      <>
        Wait for nightfall,
        <br />
        you won't regret it
      </>
    ),
  },
];

const AVATARS = [
  {
    src: "/demo-media/avatars/bot-android.webp",
    alt: "Elena Vance",
    name: "Elena Vance",
    designation: "Alpine Trekker",
  },
  {
    src: "/demo-media/avatars/bot-blob.webp",
    alt: "Tom Hardy",
    name: "Tom Hardy",
    designation: "Summit Guide",
  },
  {
    src: "/demo-media/avatars/bot-monitor.webp",
    alt: "Mara Jade",
    name: "Mara Jade",
    designation: "Trail Explorer",
  },
  {
    src: "/demo-media/avatars/bot-capsule.webp",
    alt: "Leo Silva",
    name: "Leo Silva",
    designation: "Photographer",
  },
  {
    src: "/demo-media/avatars/bot-orb.webp",
    alt: "June Carter",
    name: "June Carter",
    designation: "Mountain Guide",
  },
];

export default function HeroCarouselDemo({
  reveal = "immediate",
  interval = 5000,
  accent,
  color,
}: {
  /** In the docs the section is already on screen, so play at once. */
  reveal?: "in-view" | "immediate";
  /** Milliseconds between slides; 0 turns autoplay off. */
  interval?: number;
  /** Pins the accent; the theme's primary by default. */
  accent?: string;
  color?: string;
}) {
  return (
    <HeroCarousel
      reveal={reveal}
      interval={interval}
      accent={accent}
      color={color}
      eyebrow="Small-group treks in the mountains"
      heading={
        <>
          Watch the dawn
          <br />
          from the summit
        </>
      }
      slides={SLIDES}
      intro="Three days in the mountains with a local guide who knows every path: dawn at the crater, a hike along the crest and a night sky with no glow for miles."
      avatars={AVATARS}
      avatarsLabel="50+ travellers this season"
      cta={{ label: "Reserve a spot", href: "#book" }}
    />
  );
}
