"use client";

import { Link } from "@/i18n/navigation";
import { useEffect, useMemo, useState } from "react";
import { PRESETS } from "@/lib/diagrams/catalogue";
import { familyCounts, filterDiagrams } from "@/lib/diagrams/filter";
import { cn } from "@/lib/utils";
import { Diagram } from "@/registry/dahomey/ui/diagrams/diagram";
import { DIAGRAM_FAMILIES, DIAGRAM_FAMILY_LABELS, layoutDiagram, type DiagramFamily } from "@/registry/dahomey/ui/diagrams/geometry";
import { DgShell } from "./dg-shell";

/** Diagrams much wider than tall take a whole row on large screens, so their text stays readable. */
const WIDE = new Set(
  PRESETS.filter((p) => {
    const [, , w, h] = layoutDiagram(p.data, "wide").viewBox;
    return w / h > 2.6;
  }).map((p) => p.slug),
);

/** The diagrams catalogue: families, search and a grid of live diagrams. */
export function DgCatalogue() {
  const [family, setFamily] = useState<DiagramFamily | "all">("all");
  const [query, setQuery] = useState("");

  // `?famille=<id>` (the links of a diagram's page) opens on that family.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("famille");
    const known = DIAGRAM_FAMILIES.find((f) => f === wanted);
    if (known) setFamily(known); // eslint-disable-line react-hooks/set-state-in-effect -- read once from the URL after hydration
  }, []);
  const shown = useMemo(() => filterDiagrams(PRESETS, family, query), [family, query]);
  const counts = useMemo(() => familyCounts(PRESETS, query), [query]);
  const total = counts.reduce((n, c) => n + c.count, 0);

  const families = (
    <ul className="grid gap-px" aria-label="Familles">
      {[{ family: "all" as const, count: total }, ...counts].map((c) => (
        <li key={c.family} className="shrink-0">
          <button
            type="button"
            aria-pressed={family === c.family}
            data-testid={`dg-family-${c.family}`}
            onClick={() => setFamily(c.family)}
            className={cn(
              "flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-left whitespace-nowrap text-muted-foreground transition-colors duration-200 outline-none hover:bg-surface-1 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
              "aria-pressed:bg-surface-2 aria-pressed:font-medium aria-pressed:text-foreground",
            )}
          >
            <span className="min-w-0 flex-1 truncate">{c.family === "all" ? "Toutes" : DIAGRAM_FAMILY_LABELS[c.family]}</span>
            <span className="font-mono text-[11px] text-muted-foreground">{c.count}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <DgShell summary={family === "all" ? "Toutes" : DIAGRAM_FAMILY_LABELS[family]} side={families}>
      <header className="mb-6 grid gap-4">
        <div>
          <h1 className="text-[32px] leading-tight font-semibold tracking-[-0.03em]">Diagrammes</h1>
          <p className="mt-1.5 max-w-[640px] text-muted-foreground">
            {PRESETS.length} diagrammes au trait, vivants : les liens se tracent, les données circulent, chaque scénario se joue étape par
            étape. Survole un nœud pour suivre ses liens. Modifie les données, copie-les en React ou en SVG, ou installe-les avec la ligne de
            commande.
          </p>
        </div>
        <label className="flex h-9 min-w-0 items-center gap-2 rounded-lg bg-surface-1 px-3 sm:max-w-[360px]">
          <span className="sr-only">Rechercher un diagramme</span>
          <svg aria-hidden viewBox="0 0 24 24" className="size-4 text-(--faint)" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher : agent, webhook, canary…"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-(--faint)"
          />
        </label>
      </header>

      <p className="sr-only" aria-live="polite">
        {shown.length} diagrammes affichés
      </p>
      {shown.length === 0 ? (
        <p className="rounded-xl bg-surface-1 p-10 text-center text-muted-foreground">Aucun diagramme ne correspond à cette recherche.</p>
      ) : (
        <ul className="grid grid-cols-1 md:grid-flow-row-dense md:grid-cols-2 gap-2.5" data-testid="dg-grid">
          {shown.map((p) => (
            <li key={p.slug} data-testid="dg-card" data-slug={p.slug} className={cn(WIDE.has(p.slug) && "md:col-span-2")}>
              <Link
                href={`/diagrammes/${p.slug}`}
                className="group grid h-full grid-rows-[1fr_auto] rounded-xl bg-surface-1 p-3 outline-none transition-colors duration-200 hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <span className="grid min-h-[220px] place-items-center px-1 py-3 [&_svg[data-layout]]:max-h-[340px]" aria-hidden>
                  <Diagram preset={p} className="w-full" />
                </span>
                <span className="flex min-w-0 items-center justify-between gap-2 px-1 pt-2 text-[13px]">
                  <span className="min-w-0 flex-1 truncate font-medium">{p.title}</span>
                  <span className="max-w-[50%] truncate text-[11px] text-(--faint)">{DIAGRAM_FAMILY_LABELS[p.family]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </DgShell>
  );
}
