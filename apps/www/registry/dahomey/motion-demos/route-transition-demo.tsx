"use client";

import * as React from "react";
import { RouteTransition, useRouteTransition, type RouteTransitionVariant } from "@/components/dahomey/motion/route-transition";

const PAGES = {
  accueil: { title: "Accueil", lead: "Un registre aux couleurs du Bénin.", rows: ["Thèmes", "Animations"] },
  composants: { title: "Composants", lead: "Formulaires, affichage, blocs, effets.", rows: ["Bouton", "Onglets"] },
  themes: { title: "Thèmes", lead: "Dix palettes, en clair et en sombre.", rows: ["Latérite", "Kente"] },
} as const;
type Page = keyof typeof PAGES;

const VARIANTS: RouteTransitionVariant[] = ["rise", "slide", "fade"];

export default function RouteTransitionDemo() {
  const [page, setPage] = React.useState<Page>("accueil");
  const [variant, setVariant] = React.useState<RouteTransitionVariant>("rise");
  return (
    <div className="grid w-full max-w-[420px] gap-2.5">
      <div className="overflow-hidden rounded-xl bg-muted">
        <RouteTransition routeKey={page} variant={variant}>
          <Screen page={page} onGo={setPage} />
        </RouteTransition>
      </div>
      <div role="group" aria-label="Variante" className="inline-flex gap-0.5 justify-self-start rounded-md bg-muted p-[3px]">
        {VARIANTS.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={v === variant}
            onClick={() => setVariant(v)}
            className="h-6 rounded-[5px] px-2 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-background aria-pressed:text-foreground"
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}

/** One page of the mini site; its links go through the route transition. */
function Screen({ page, onGo }: { page: Page; onGo: (page: Page) => void }) {
  const go = useRouteTransition();
  const current = PAGES[page];
  return (
    <div className="grid gap-3 p-3.5">
      <nav aria-label="Mini site" className="flex gap-1">
        {(Object.keys(PAGES) as Page[]).map((p) => (
          <button
            key={p}
            type="button"
            aria-current={p === page ? "page" : undefined}
            onClick={() => p !== page && go(() => onGo(p))}
            className="h-7 rounded-md px-2.5 text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-background aria-[current=page]:text-foreground"
          >
            {PAGES[p].title}
          </button>
        ))}
      </nav>
      <div className="px-1">
        <p className="text-lg font-semibold tracking-[-0.02em]">{current.title}</p>
        <p className="text-[13px] text-muted-foreground">{current.lead}</p>
      </div>
      <ul className="grid grid-cols-2 gap-1.5">
        {current.rows.map((row) => (
          <li key={row} className="flex h-9 items-center justify-between rounded-lg bg-background px-3 text-[13px]">
            {row}
            <span aria-hidden="true" className="text-muted-foreground">→</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
