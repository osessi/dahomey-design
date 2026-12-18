"use client";

/**
 * Timeline Cable, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  TimelineCableBlock,
  type TimelineCableEvent,
} from "../blocks/TimelineCableBlock";
import { Mountain, Route } from "lucide-react";

const CDN = "/demo-media/render-jar.webp";

// Media is any non-interactive node. Here, a photograph that fills the area.
function Photo({ src, alt }: { src: string; alt: string }) {
  return <img src={src} alt={alt} loading="lazy" draggable={false} className="size-full object-cover" />;
}

const events: TimelineCableEvent[] = [
  {
    id: "trailhead",
    date: "2023-05-14",
    title: "Into the trees",
    media: (
      <Photo
        src={`/demo-media/render-bot-cube.webp`}
        alt="A dirt trail winding through tall forest"
      />
    ),
    meta: (
      <>
        <Route aria-hidden className="size-4" /> 12 km
      </>
    ),
  },
  {
    id: "base-camp",
    date: "2023-09-02",
    title: "Under the granite wall",
    media: (
      <Photo
        src={`/demo-media/render-stool.webp`}
        alt="A granite cliff above a sunlit meadow and pines"
      />
    ),
    meta: (
      <>
        <Mountain aria-hidden className="size-4" /> 2,100 m
      </>
    ),
  },
  {
    id: "river",
    date: "2024-03-18",
    title: "Cold water at first light",
    media: (
      <Photo
        src={`/demo-media/render-bot-android.webp`}
        alt="A shallow river in a misty valley at dawn"
      />
    ),
    meta: (
      <>
        <Route aria-hidden className="size-4" /> 18 km
      </>
    ),
  },
  {
    id: "summit",
    date: "2024-08-09",
    title: "The last scramble",
    media: (
      <Photo
        src={`/demo-media/render-magnifier.webp`}
        alt="A lone hiker standing on a rock above misty forested hills"
      />
    ),
    meta: (
      <>
        <Mountain aria-hidden className="size-4" /> 3,480 m
      </>
    ),
  },
  {
    id: "clouds",
    date: "2025-02-21",
    title: "A sea of cloud at sunset",
    media: (
      <Photo
        src={`/demo-media/render-rocket.webp`}
        alt="Snowy peaks rising above a layer of cloud at sunset"
      />
    ),
    meta: (
      <>
        <Mountain aria-hidden className="size-4" /> 3,900 m
      </>
    ),
  },
];

// Drag it sideways, scroll the mouse wheel over it, or press the arrow keys.
export default function TimelineCableExample() {
  return <TimelineCableBlock events={events} defaultValue="river" />;
}
