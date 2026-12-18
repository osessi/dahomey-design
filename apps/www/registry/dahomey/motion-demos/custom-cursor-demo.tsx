"use client";

import * as React from "react";
import { CustomCursor } from "@/components/dahomey/motion/custom-cursor";

export default function CustomCursorDemo() {
  const area = React.useRef<HTMLDivElement>(null);
  return (
    <div ref={area} className="grid w-full max-w-[460px] gap-2.5 rounded-xl bg-muted p-4">
      <CustomCursor scope={area} />
      <p className="text-sm text-muted-foreground">À la souris : survole la zone, puis chaque élément.</p>
      <div className="grid grid-cols-2 gap-2.5">
        <a href="#apercu" data-cursor="Voir" className="grid min-h-24 content-end rounded-lg bg-background p-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring">
          Projet
          <span className="font-mono text-[11px] font-normal text-muted-foreground">data-cursor</span>
        </a>
        <div className="grid min-w-0 content-between gap-2.5">
          <button type="button" className="h-10 rounded-lg bg-primary text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            Un bouton
          </button>
          <input aria-label="Ton nom" placeholder="Ton nom" className="h-10 w-full min-w-0 rounded-lg bg-background px-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring" />
        </div>
      </div>
    </div>
  );
}
