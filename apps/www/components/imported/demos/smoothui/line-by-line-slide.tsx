"use client";

/**
 * Line By Line Slide demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import LineByLineSlide from "@/registry/dahomey/smoothui/line-by-line-slide";

const LineByLineSlideDemo = () => (
  <div className="flex min-h-[300px] flex-col items-center justify-center gap-6 text-center">
    <LineByLineSlide className="font-bold text-4xl tracking-tight">
      {"Beautiful by design.\nPowerful by nature."}
    </LineByLineSlide>
    <LineByLineSlide
      className="text-lg text-muted-foreground"
      delay={400}
      lines={["Per-line slide reveal.", "Apple landing page vibes."]}
    />
  </div>
);

export default LineByLineSlideDemo;
