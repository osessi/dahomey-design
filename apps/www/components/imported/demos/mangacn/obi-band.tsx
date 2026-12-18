"use client";

/**
 * Obi Band demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ObiBand } from "@/registry/dahomey/mangacn/signature/obi-band"
import { VolumeCover } from "./mapless"

// Covers of "Mapless", the showcase's series (AI-generated pictures, see public/art/CREDITS.md).
const Dusk = () => <VolumeCover volume={1} />

const Stripes = () => <VolumeCover volume={3} />

const Tower = () => <VolumeCover volume={2} />


function Preview() {
  return (
    <div className="mx-auto grid w-full max-w-2xl grid-cols-2 justify-items-center gap-x-6 gap-y-10 sm:grid-cols-3">
      <ObiBand tone="accent" size="md" headline="Mapless" caption="Over 2 million copies in print" badge="NEW">
        <Dusk />
      </ObiBand>
      <ObiBand tone="ink" size="lg" headline="The Eraser" caption="Volume 2, out now">
        <Tower />
      </ObiBand>
      <ObiBand tone="paper" size="sm" headline="Coming soon" caption="Volume 3">
        <Stripes />
      </ObiBand>
    </div>
  )
}


export default Preview
