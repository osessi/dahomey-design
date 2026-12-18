"use client";

/**
 * Video Accordion, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  AccordionPanel,
  VideoAccordion,
} from "../blocks/VideoAccordionBlock";

const samplePanels: AccordionPanel[] = [
  {
    id: "ocean",
    title: "Alpine Sanctuary",
    description:
      "Explore the tranquil turquoise waters of pristine high-altitude mountain lakes surrounded by majestic peaks.",
    videoSrc: "/videos/sanctuary.mp4",
    posterUrl:
      "/demo-media/render-bell.webp",
  },
  {
    id: "wildlife",
    title: "Emerald Rainforest",
    description:
      "Venture deep into lush, ancient pine groves and mist-shrouded woodland valleys untouched by time.",
    videoSrc: "/videos/rainforest.mp4",
    posterUrl:
      "/demo-media/render-bot-android.webp",
  },
  {
    id: "soaring",
    title: "Highland Ridge",
    description:
      "Soar above golden sunset horizons, jagged rocky cliffs, and sweeping atmospheric cloudscapes.",
    videoSrc: "/videos/ridge.mp4",
    posterUrl:
      "/demo-media/render-bot-cube.webp",
  },
  {
    id: "nature",
    title: "Cascading Waterfalls",
    description:
      "Listen to the peaceful roar of crystal streams flowing through mossy granite boulders in deep wilderness.",
    videoSrc: "/videos/waterfalls.mp4",
    posterUrl:
      "/demo-media/render-bot-cube.webp",
  },
];

export default function VideoAccordionDemo({
  defaultActiveId,
  panelCount,
}: {
  /** Starts with one panel already expanded instead of the resting state. */
  defaultActiveId?: string;
  /** Trims the rail so you can see how few panels still read well. */
  panelCount?: number;
}) {
  const panels = panelCount ? samplePanels.slice(0, panelCount) : samplePanels;

  return (
    <div className="w-full h-full flex items-center justify-center relative">
      <div className="w-full h-full relative z-10">
        {/* By omitting defaultActiveId, it starts in the clean resting state */}
        <VideoAccordion
          key={`${defaultActiveId}-${panels.length}`}
          panels={panels}
          defaultActiveId={defaultActiveId}
          className="w-full h-full min-h-[500px]"
        />
      </div>
    </div>
  );
}
