"use client";

/**
 * Toned Image demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TonedImage } from "@/registry/dahomey/mangacn/signature/toned-image"
import { artSrc } from "./mapless"

/** A picture from "Mapless", the showcase's series (AI-generated, see public/art/CREDITS.md): already inked, toned here only to show the effect. */
const SCENE = artSrc("lighthouse-night", 320)


function Threshold() {
  return (
    <div className="flex w-full justify-center">
      <TonedImage src={SCENE} alt="A lighthouse on a floating island at night" density={8} threshold={0.4} className="aspect-[4/3] w-full max-w-sm border-ink" />
    </div>
  )
}


export default Threshold
