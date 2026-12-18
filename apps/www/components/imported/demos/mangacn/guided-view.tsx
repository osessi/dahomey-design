"use client";

/**
 * Guided View demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMemo, useState } from "react"
import { GuidedView, type GuidedImagePage } from "@/registry/dahomey/mangacn/signature/guided-view"
import { ChapterEnd } from "@/registry/dahomey/mangacn/signature/chapter-end"
import { Button } from "@/registry/dahomey/mangacn/ui/button"
import { chapterPages } from "./reader-art"
import { JSON_CHAPTER } from "./reader-json"

/** Scans with their panel boxes, measured by hand in percent of the page. */
function scans(): GuidedImagePage[] {
  return chapterPages().map((p) => ({ ...p, panels: p.panels.map(({ alt, ...box }) => ({ ...box, label: alt })) }))
}


function Preview() {
  const [source, setSource] = useState<"data" | "scans">("scans")
  const [order, setOrder] = useState<"rtl" | "ltr">("ltr")
  const scanPages = useMemo(() => scans(), [])
  const pages = source === "data" ? JSON_CHAPTER.map((page, i) => ({ page, alt: `Page ${i + 1}` })) : scanPages
  const choice = <V extends string>(value: V, current: V, set: (v: V) => void, text: string) => (
    <button
      type="button"
      aria-pressed={value === current}
      onClick={() => set(value)}
      className="min-h-11 border-ink px-3 font-letter text-sm uppercase aria-pressed:ink-fill focus-ink sm:min-h-9"
    >
      {text}
    </button>
  )
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {choice("data", source, setSource, "Page data")}
        {choice("scans", source, setSource, "Scans + boxes")}
        <span className="w-2" />
        {choice("ltr", order, setOrder, "Western LTR")}
        {choice("rtl", order, setOrder, "Manga RTL")}
      </div>
      {/* made for phones: the demo keeps a phone's width */}
      <div className="mx-auto w-full max-w-sm">
        <GuidedView
          key={`${source}-${order}`}
          pages={pages}
          direction={order}
          className="h-[38rem]!"
          end={
            <ChapterEnd chapter="Chapter 1" next={{ number: 2, title: "The lighthouse keeper", date: "Dec 10" }}>
              <Button variant="outline">Back to the series</Button>
            </ChapterEnd>
          }
        />
      </div>
    </div>
  )
}


export default Preview
