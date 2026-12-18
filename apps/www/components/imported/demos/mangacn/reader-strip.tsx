"use client";

/**
 * Reader Strip demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import { ReaderStrip, type ReaderStripPage } from "@/registry/dahomey/mangacn/signature/reader-strip"
import { ReadingProgress } from "@/registry/dahomey/mangacn/signature/reading-progress"
import { artPage } from "./mapless"

const COVER: ReaderStripPage = artPage("cover-1")

const BRIDGE: ReaderStripPage = artPage("page-1-bridge")

const LIGHTHOUSE: ReaderStripPage = artPage("page-2-lighthouse")

const BROKEN: ReaderStripPage = { ...BRIDGE, src: "data:image/png;base64,broken", srcSet: undefined }

const BROKEN_AT = 4


const CHAPTER = [COVER, BRIDGE, LIGHTHOUSE, COVER, BROKEN, LIGHTHOUSE]


function Preview() {
  const [pages, setPages] = useState(CHAPTER)
  const [at, setAt] = useState({ ratio: 0, index: 0 })
  const [ended, setEnded] = useState(false)
  return (
    <div className="grid w-[22rem] max-w-full gap-4">
      <p className="max-w-prose text-sm">
        Scroll the page: the strip follows it. Page 5 fails on purpose; Retry loads it.
      </p>
      <ReaderStrip
        aria-label="Mapless, chapter 1"
        pages={pages}
        gap="md"
        onProgress={(ratio, index) => setAt({ ratio, index })}
        onEnd={() => setEnded(true)}
        onRetry={(i) => setPages((list) => list.map((p, j) => (j === i && i === BROKEN_AT ? BRIDGE : p)))}
      />
      <div className="sticky bottom-3 z-10 max-md:bottom-[4.25rem] mx-auto grid w-full max-w-[30rem] gap-1 border-ink bg-background px-3 py-2">
        <span className="font-letter text-sm tracking-wide uppercase">{ended ? "Chapter read" : "Mapless · ch. 1"}</span>
        <ReadingProgress
          value={Math.round(at.ratio * 100)}
          label="Chapter progress"
          showValue
          valueText={`Page ${at.index + 1} / ${pages.length}`}
        />
      </div>
    </div>
  )
}


function Retry() {
  const [pages, setPages] = useState<ReaderStripPage[]>([COVER, BROKEN, LIGHTHOUSE])
  return (
    <ReaderStrip
      aria-label="Mapless, page 2 fails"
      pages={pages}
      gap="sm"
      onRetry={(i) => setPages((list) => list.map((p, j) => (j === i ? BRIDGE : p)))}
    />
  )
}


export default Preview
