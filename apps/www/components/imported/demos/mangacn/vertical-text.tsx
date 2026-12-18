"use client";

/**
 * Vertical Text demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Tcy, VerticalText } from "@/registry/dahomey/mangacn/signature/vertical-text"

function Preview() {
  return (
    <div className="flex justify-center">
      <figure className="grid justify-items-center gap-2">
        <VerticalText as="p" height="12rem" className="text-2xl">
          雨の夜、<Tcy>12</Tcy>時。駅のホームで、まだ電車を待っている。
        </VerticalText>
        <figcaption className="max-w-56 text-center text-sm">
          “A rainy night, 12 o’clock. Still waiting for the train on the platform.” Columns run right to left; the 12 stands in one cell.
        </figcaption>
      </figure>
    </div>
  )
}


export default Preview
