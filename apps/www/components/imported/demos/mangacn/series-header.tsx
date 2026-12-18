"use client";

/**
 * Series Header demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SeriesHeader } from "@/registry/dahomey/mangacn/signature/series-header"
import { Button } from "@/registry/dahomey/mangacn/ui/button"
import { VolumeCover } from "./mapless"

const SUMMARY =
  "Above the clouds, the islands drift and no map stays true for long. Suzu, an apprentice cartographer, draws the way as she walks: what her brush inks becomes real, bridges included. Kuro, a small dragon made of her ink, keeps watch while she sleeps. But every new road brings the Eraser, a white knight who believes the sky must stay as it was drawn, and whose spear undoes whatever Suzu makes. A journey about mapping a world that keeps moving."


const STATS = [
  { label: "Chapters", value: 17 },
  { label: "Volumes", value: 2 },
  { label: "Readers", value: "12.4k" },
]


function Preview() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <SeriesHeader
        as="h2"
        title="Mapless"
        altTitle="The cartographer of the drifting sky"
        author="Story and art: Studio Mapless"
        cover={<VolumeCover volume={1} />}
        status="ongoing"
        genres={["Adventure", "Fantasy"]}
        stats={STATS}
        summary={SUMMARY}
        actions={
          <>
            <Button className="min-h-11 sm:min-h-8">Start reading</Button>
            <Button variant="outline" className="min-h-11 sm:min-h-8">
              Add to shelf
            </Button>
          </>
        }
      />
    </div>
  )
}


export default Preview
