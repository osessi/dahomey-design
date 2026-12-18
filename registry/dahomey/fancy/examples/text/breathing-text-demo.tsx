/**
 * Texte qui respire, from Fancy Components (https://www.fancycomponents.dev).
 * Copyright (c) 2024 Daniel Petho. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import BreathingText from "../../text/breathing-text"

export default function Preview() {
  return (
    <div className="w-full h-full text-3xl sm:text-4xl md:text-5xl flex flex-row gap-12 items-center justify-center font-sans bg-surface-1">
      <div className="flex flex-col items-center justify-center text-foreground">
        <BreathingText
          staggerDuration={0.08}
          fromFontVariationSettings="'wght' 100, 'slnt' 0"
          toFontVariationSettings="'wght' 800, 'slnt' -10"
        >
          souffle lent
        </BreathingText>
      </div>
    </div>
  )
}
