"use client";

/**
 * Page Thumbnails demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMemo, useState } from "react"
import { PageThumbnails } from "@/registry/dahomey/mangacn/signature/page-thumbnails"
import { chapterPages } from "./reader-art"

function Preview() {
  const pages = useMemo(() => chapterPages(), [])
  const [page, setPage] = useState(1)
  const [order, setOrder] = useState<"rtl" | "ltr">("rtl")
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-sm">
        <span>Order:</span>
        {(["rtl", "ltr"] as const).map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={order === o}
            onClick={() => setOrder(o)}
            className="min-h-11 border-ink px-3 font-letter uppercase aria-pressed:ink-fill focus-ink sm:min-h-9"
          >
            {o === "rtl" ? "Manga RTL" : "Western LTR"}
          </button>
        ))}
        <span aria-live="polite">Reading page {page + 1}</span>
      </div>
      <PageThumbnails pages={pages} current={page} readUntil={page} direction={order} onSelect={setPage} />
    </div>
  )
}


export default Preview
