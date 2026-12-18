"use client";

/**
 * Volume Card demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { VolumeCard } from "@/registry/dahomey/mangacn/signature/volume-card"
import { VolumeCover, artSrc, type ArtName } from "./mapless"

/** A volume of the series gets its cover with the title lettered on it; an extra shows its picture. */
const cover = (name: ArtName) =>
  name === "cover-1" ? <VolumeCover volume={1} /> : name === "cover-2" ? <VolumeCover volume={2} /> : name === "cover-3-teaser" ? <VolumeCover volume={3} /> : artSrc(name, 160)


function Preview() {
  return (
    <div className="w-44">
      <VolumeCard title="Mapless" volume={2} author="Studio Mapless" cover={cover("cover-2")} status="ongoing" read={3} total={8} href="#" />
    </div>
  )
}


export default Preview
