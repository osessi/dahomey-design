"use client";

/**
 * Magazine Cover demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MagazineCover, type CoverLine } from "@/registry/dahomey/mangacn/signature/magazine-cover"
import { artSrc } from "./mapless"

// On these covers the character stands in the middle and to the right: the lines go down the calm left side
// (sky, bridge, rocks), never over a face or a body.
const LINES: CoverLine[] = [
  { text: "New series: Mapless", highlight: true },
  { text: "48 pages in colour" },
  { text: "Interview: inking the sky" },
]


function Preview() {
  return (
    <div className="mx-auto grid w-full max-w-2xl grid-cols-1 justify-items-center gap-8 sm:grid-cols-2">
      <MagazineCover
        href="#"
        title="Weekly Ink"
        tagline="Stories that hit the page"
        issue="No. 12"
        date="Spring"
        image={artSrc("cover-1", 200)}
        lines={LINES}
        headline="Suzu draws a bridge"
        className="max-w-sm"
      />
      <MagazineCover
        title="Mapless"
        issue="No. 3"
        date="Vol. 2"
        image={artSrc("cover-2", 200)}
        lines={[
          { text: "The Eraser strikes" },
          { text: "Free map inside" },
        ]}
        className="max-w-sm"
      />
    </div>
  )
}


const cover = (extra: Partial<React.ComponentProps<typeof MagazineCover>> = {}) => (
  <MagazineCover
    title="Weekly Ink"
    issue="No. 12"
    date="Spring"
    image={artSrc("cover-1", 200)}
    lines={LINES.slice(0, 3)}
    headline="First page"
    className="w-44"
    {...extra}
  />
)


export default Preview
