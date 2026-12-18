/**
 * Traînée de pixels, from Fancy Components (https://www.fancycomponents.dev).
 * Copyright (c) 2024 Daniel Petho. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import useScreenSize from "../../hooks/use-screen-size"
import PixelTrail from "../../background/pixel-trail"

const PixelTrailDemo: React.FC = () => {
  const screenSize = useScreenSize()

  return (
    <div className="w-full h-full bg-background text-foreground flex flex-col font-mono">
      <div className="absolute inset-0 z-0">
        <PixelTrail
          pixelSize={screenSize.lessThan(`md`) ? 16 : 24}
          fadeDuration={500}
          pixelClassName="bg-foreground"
        />
      </div>

      <div className="justify-center items-center flex flex-col w-full h-full">
        <h2 className="font-mono text-3xl sm:text-4xl md:text-6xl uppercase">
          LAGUNE STUDIO
        </h2>
        <p className="pt-0.5 sm:pt-2 text-xs sm:text-base md:text-xl">
          Rendre le web amusant.
        </p>
      </div>
    </div>
  )
}

export default PixelTrailDemo
