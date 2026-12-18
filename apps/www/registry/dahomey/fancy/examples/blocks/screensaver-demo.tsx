/**
 * Images qui rebondissent comme un économiseur d'écran, from Fancy Components (https://www.fancycomponents.dev).
 * Copyright (c) 2024 Daniel Petho. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react"

const exampleImages = [
  "/demo-media/photos/ganvie-pirogue.webp",
  "/demo-media/photos/cotonou-plage.webp",
  "/demo-media/photos/abomey-bougainvillier.webp",
  "/demo-media/photos/ganvie-maison.webp",
  "/demo-media/photos/kente-metier.webp",
  "/demo-media/photos/ganvie-mangrove.webp",
].map((url) => ({ url }))

import Screensaver from "../../blocks/screensaver"

const CirclingElementsDemo: React.FC = () => {
  const containerRef = React.useRef<HTMLDivElement>(null)

  return (
    <div
      className="w-full h-full bg-background overflow-hidden flex items-center justify-center relative text-foreground"
      ref={containerRef}
    >
      <h1 className="z-30 text-3xl md:text-6xl font-sans">
        page introuvable
      </h1>
      {[...exampleImages, ...exampleImages].map((image, index) => (
        <Screensaver
          key={index}
          speed={1}
          startPosition={{ x: index * 3, y: index * 3 }}
          startAngle={40}
          containerRef={containerRef}
        >
          <div className="w-20 h-20 md:w-48 md:h-48 overflow-hidden">
            <img
              src={image.url}
              alt={`Photo du Bénin ${index + 1}`}
              className="w-full h-full object-cover"
            />
          </div>
        </Screensaver>
      ))}
    </div>
  )
}

export default CirclingElementsDemo
