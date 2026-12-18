"use client";

/**
 * Ruby demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Ruby } from "@/registry/dahomey/mangacn/signature/ruby"

const SENTENCE = (reveal: "always" | "hover" | "never", size = "text-3xl") => (
  <p lang="ja" className={`${size} leading-[2.2] whitespace-nowrap`}>
    <Ruby reveal={reveal} parts={[["漢", "かん"], ["字", "じ"]]} />
    を
    <Ruby reveal={reveal} base="読" reading="よ" />
    む
  </p>
)


function Preview() {
  return (
    <div className="grid justify-items-center gap-2 text-center">
      {SENTENCE("always")}
      <p className="max-w-prose text-sm">“To read kanji.” A reading per character (parts), or one over a whole word (base + reading).</p>
    </div>
  )
}


export default Preview
