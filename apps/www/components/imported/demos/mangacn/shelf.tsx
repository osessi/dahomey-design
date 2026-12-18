"use client";

/**
 * Shelf demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import { Shelf, type ShelfVolume } from "@/registry/dahomey/mangacn/signature/shelf"
import { VolumeCover } from "./mapless"

// "Mapless", the showcase's series: volumes 1 and 2 out, volume 3 coming (its cover is a crop).
const VOLUMES: ShelfVolume[] = [
  { id: "m-1", title: "Mapless", volume: 1, author: "Studio Mapless", cover: <VolumeCover volume={1} />, status: "completed", read: 8, total: 8, thickness: 2, spine: "band" },
  { id: "m-2", title: "Mapless", volume: 2, author: "Studio Mapless", cover: <VolumeCover volume={2} />, status: "ongoing", read: 3, total: 8, thickness: 3, spine: "tone" },
  { id: "m-3", title: "Mapless", volume: 3, author: "Studio Mapless", cover: <VolumeCover volume={3} />, status: "new", read: 0, total: 8, thickness: 1, spine: "plain" },
]


function Preview() {
  const [opened, setOpened] = useState<string | null>(null)
  const [order, setOrder] = useState<"ltr" | "rtl">("ltr")
  return (
    <div className="mx-auto grid w-full max-w-xl gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-sm">
        <span>Order:</span>
        {(["ltr", "rtl"] as const).map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={order === o}
            onClick={() => setOrder(o)}
            className="min-h-11 border-ink px-3 font-letter uppercase aria-pressed:ink-fill focus-ink sm:min-h-9"
          >
            {o === "rtl" ? "Vol. 1 at the right" : "Vol. 1 at the left"}
          </button>
        ))}
      </div>
      <Shelf volumes={VOLUMES} direction={order} defaultSelected="m-2" openLabel="Read" onOpen={(v) => setOpened(`${v.title}, vol. ${v.volume}`)} />
      <p aria-live="polite" className="text-center font-mono text-sm">
        {opened ? `Opening ${opened}…` : "Pull a volume, then Read."}
      </p>
    </div>
  )
}


export default Preview
