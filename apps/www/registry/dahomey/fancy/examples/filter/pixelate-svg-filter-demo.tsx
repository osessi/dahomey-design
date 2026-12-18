/**
 * Filtre de pixellisation, from Fancy Components (https://www.fancycomponents.dev).
 * Copyright (c) 2024 Daniel Petho. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useRef } from "react"
import PixelateSvgFilter from "../../filter/pixelate-svg-filter"
import { useMousePosition } from "../../hooks/use-mouse-position"

export default function PixelateSVGFilterDemo() {
    const containerRef = useRef<HTMLDivElement>(null)
    const mousePosition = useMousePosition(containerRef)
    const pixelSize = mousePosition.x === 0 && mousePosition.y === 0 ? 12 : Math.min(Math.max(mousePosition.x / 30, 1), 64)

  return (
    <div className="relative flex flex-col items-center justify-center w-full h-full gap-4 bg-background" ref={containerRef}>
      <PixelateSvgFilter id="pixelate-filter" size={pixelSize} crossLayers />
      <div 
        id="image-container"
        className="w-1/2 md:w-1/3 h-1/2 overflow-hidden relative text-foreground"
        style={{ filter: "url(#pixelate-filter)" }}
      >
        <video
          src={"/demo-media/video/ganvie.mp4"}
          className="w-full h-full object-cover absolute inset-0"
          autoPlay
          muted
          playsInline
          loop
          aria-label="Pirogues sur le lac Nokoué, à Ganvié"
          //style={{ filter: "url(#pixelate-filter)" }}

        />
      </div>
      
    </div>
  )
}
