"use client";

import * as React from "react";
import { ActiveMarker, ActiveMarkerItem } from "@/components/dahomey/motion/active-marker";

const LINKS = ["Aperçu", "Docs", "Thèmes", "Animations"];

export default function ActiveMarkerDemo() {
  const [value, setValue] = React.useState("Docs");
  return (
    <nav aria-label="Sections" className="max-w-full overflow-x-auto">
      <ActiveMarker value={value} className="flex gap-1 rounded-xl bg-muted p-1">
        {LINKS.map((link) => (
          <ActiveMarkerItem key={link} value={link} markerClassName="rounded-lg bg-background">
            <button
              type="button"
              aria-current={link === value ? "page" : undefined}
              onClick={() => setValue(link)}
              className="h-8 rounded-lg px-3 text-[13px] whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:text-foreground aria-[current=page]:font-medium"
            >
              {link}
            </button>
          </ActiveMarkerItem>
        ))}
      </ActiveMarker>
    </nav>
  );
}
