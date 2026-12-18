"use client";

/**
 * Page Reader demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMemo } from "react"
import { PageReader } from "@/registry/dahomey/mangacn/signature/page-reader"
import { chapterPages } from "./reader-art"

/** Frozen readers: a fixed page, spread and background in a short stage. */
function Frozen(props: Partial<React.ComponentProps<typeof PageReader>>) {
  const pages = useMemo(() => chapterPages(), [])
  return <PageReader pages={pages} className="h-[26rem]! min-h-0!" {...props} />
}


function DoubleSpread() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Frozen spread="double" defaultPage={1} />
    </div>
  )
}


export default DoubleSpread
