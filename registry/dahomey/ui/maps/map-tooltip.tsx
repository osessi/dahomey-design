"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { MapOverlay, useMap, type MapHover } from "./map";

/*
 * The tooltip of a map: follows the pointer over a region, a marker or a
 * bubble, and stays on the region the keyboard focuses. It repeats what the
 * focused element's accessible name already says, so it is hidden from
 * assistive technologies.
 */

export type MapTooltipProps = {
  /** Custom content; by default the title and the detail line. */
  children?: (hover: MapHover) => React.ReactNode;
  className?: string;
};

export function MapTooltip({ children, className }: MapTooltipProps) {
  const { hover, width, height } = useMap();
  if (!hover) return null;
  const left = (hover.x / width) * 100;
  const top = (hover.y / height) * 100;
  if (left < -2 || left > 102 || top < -2 || top > 102) return null;
  const below = hover.y < height * 0.2;
  const x = left < 16 ? "-12px" : left > 84 ? "calc(-100% + 12px)" : "-50%";
  const y = below ? "16px" : "calc(-100% - 14px)";
  return (
    <MapOverlay>
      <div
        aria-hidden="true"
        data-slot="map-tooltip"
        className={cn("absolute z-10 max-w-60 rounded-md bg-popover px-2.5 py-1.5 text-xs leading-snug text-popover-foreground shadow-md shadow-black/20", className)}
        style={{ left: `${left}%`, top: `${top}%`, transform: `translate(${x}, ${y})` }}
      >
        {children ? (
          children(hover)
        ) : (
          <>
            <span className="block font-medium">{hover.title}</span>
            {hover.detail && <span className="block font-mono text-[11px] text-muted-foreground tabular-nums">{hover.detail}</span>}
          </>
        )}
      </div>
    </MapOverlay>
  );
}
