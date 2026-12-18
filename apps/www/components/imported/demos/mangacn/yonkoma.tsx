"use client";

/**
 * Yonkoma demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Fragment } from "react"
import { Place } from "@/registry/dahomey/mangacn/signature/panel"
import { Yonkoma } from "@/registry/dahomey/mangacn/signature/yonkoma"
import { SpeechBubble } from "@/registry/dahomey/mangacn/signature/speech-bubble"
import { Sfx } from "@/registry/dahomey/mangacn/signature/sfx"
import { artSrc, type ArtName } from "./mapless"

const LABELS: [string, string, string, string] = ["Suzu inks a map by the fire.", "The map takes shape.", "Kuro dozes off.", "Suzu laughs: done!"]


// Crops of "Mapless", the showcase's series (AI-generated pictures, see public/art/CREDITS.md).
const BEATS: ArtName[] = ["suzu-drawing", "map", "kuro-sleeping", "suzu-face"]

function Beat({ step }: { step: 1 | 2 | 3 | 4 }) {
  return <img src={artSrc(BEATS[step - 1], 240)} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
}


function Story({ size = "md" }: { size?: "sm" | "md" }) {
  const md = size === "md"
  return [
      <Fragment key="1">
        <Beat step={1} />
        {md && (
          <Place x={90} y={22} anchor="top-right">
            <SpeechBubble pointAt={{ x: "52%", y: "62%" }}>One more line…</SpeechBubble>
          </Place>
        )}
      </Fragment>,
      <Fragment key="2">
        <Beat step={2} />
      </Fragment>,
      <Fragment key="3">
        <Beat step={3} />
        {md && (
          <Place x={40} y={10} anchor="top">
            <SpeechBubble variant="thought" pointAt={{ x: "55%", y: "45%" }}>
              zzz…
            </SpeechBubble>
          </Place>
        )}
      </Fragment>,
      <Fragment key="4">
        <Beat step={4} />
        {md && (
          <Place x={86} y={16} rotate={10}>
            <Sfx size="sm">ジャン</Sfx>
          </Place>
        )}
      </Fragment>,
  ]
}


/** The strip in a row first (four panels side by side from 40rem, a column on phones). */
function Preview() {
  return (
    <Yonkoma orientation="auto" labels={LABELS} title="The map" className="mx-auto max-w-[13rem] sm:max-w-3xl">
      {Story({})}
    </Yonkoma>
  )
}


export default Preview
