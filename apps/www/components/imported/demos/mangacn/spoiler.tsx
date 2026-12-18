"use client";

/**
 * Spoiler demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Spoiler } from "@/registry/dahomey/mangacn/signature/spoiler"
import { artSrc } from "./mapless"

// A panel from "Mapless", the showcase's series (AI-generated, see public/art/CREDITS.md).
function Panel() {
  return <img src={artSrc("spear-clash", 320)} alt="The Eraser's spear smashes the ink bridge" className="mx-auto block aspect-[4/3] h-auto w-full max-w-[23rem] object-cover" />
}


function Preview() {
  return (
    <div className="w-72">
      <Spoiler label="Chapter 4 ending" className="w-full">
        <Panel />
      </Spoiler>
    </div>
  )
}


export default Preview
