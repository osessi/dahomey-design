"use client";

/**
 * Stat demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Stat } from "@/registry/dahomey/mangacn/signature/stat"

function Preview() {
  return (
    <div className="flex flex-wrap justify-center gap-6">
      <Stat className="w-44" label="Readers" value="12.4k" delta="+8% this week" trend="up" emphasis />
      <Stat className="w-44" label="Chapters" value="48" delta="+2" trend="up" />
      <Stat className="w-44" label="Drop-off" value="3.1%" delta="-0.4 pt" trend="down" />
    </div>
  )
}


export default Preview
