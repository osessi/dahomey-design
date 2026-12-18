"use client";

/**
 * Character Card demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CharacterCard } from "@/registry/dahomey/mangacn/signature/character-card"
import { artSrc } from "./mapless"

// The cast of "Mapless", the showcase's series (AI-generated pictures, see public/art/CREDITS.md).
const KAI = artSrc("suzu-full", 260)

const STATS = [
  { label: "Ink", value: 82 },
  { label: "Speed", value: 6, max: 10 },
  { label: "Nerve", value: 47 },
]


function Preview() {
  return (
    <div className="flex flex-wrap justify-center gap-8 py-2">
      <CharacterCard
        className="w-72"
        name="Suzu"
        role="Apprentice cartographer"
        image={KAI}
        toned={false}
        stats={STATS}
        tags={["Brush", "Never lost"]}
        quote="No bridge? I'll draw one."
        interactive
      />
      <CharacterCard
        className="w-72"
        name="The Eraser"
        role="Knight of the blank sky"
        stats={[
          { label: "Resolve", value: 9, max: 10 },
          { label: "Mercy", value: 12 },
        ]}
        tags={["Spear", "Silent"]}
        quote="What is drawn can be undone."
      />
    </div>
  )
}


export default Preview
