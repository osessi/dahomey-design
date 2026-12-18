"use client";

/**
 * Chapter End demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import { ChapterEnd } from "@/registry/dahomey/mangacn/signature/chapter-end"
import { Button } from "@/registry/dahomey/mangacn/ui/button"
import { artSrc } from "./mapless"

// The next chapter's cover: a crop from "Mapless" (AI-generated, see public/art/CREDITS.md).
const Cover = () => <img src={artSrc("lighthouse-night", 120)} alt="" className="size-full object-cover" />


const NEXT = { number: 13, title: "The lighthouse keeper", href: "#", cover: <Cover /> }

function Actions() {
  return (
    <>
      <Button variant="outline" size="sm" className="min-h-11 sm:min-h-8">
        Back to series
      </Button>
      <Button variant="ghost" size="sm" className="min-h-11 sm:min-h-8">
        Comments
      </Button>
    </>
  )
}


function Preview() {
  const [reading, setReading] = useState<"rtl" | "ltr">("rtl")
  return (
    <div className="mx-auto grid w-full max-w-lg gap-4">
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Reading order">
        <Button
          variant="outline"
          size="sm"
          className="min-h-11 sm:min-h-8 aria-pressed:bg-foreground! aria-pressed:text-background!"
          aria-pressed={reading === "rtl"}
          onClick={() => setReading("rtl")}
        >
          Manga RTL
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="min-h-11 sm:min-h-8 aria-pressed:bg-foreground! aria-pressed:text-background!"
          aria-pressed={reading === "ltr"}
          onClick={() => setReading("ltr")}
        >
          Western LTR
        </Button>
      </div>
      <div data-reading={reading}>
        <ChapterEnd chapter="Chapter 12 · Echo" next={NEXT}>
          <Actions />
        </ChapterEnd>
      </div>
    </div>
  )
}


export default Preview
