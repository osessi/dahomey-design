"use client";

import { useMemo } from "react";
import { ItemFrame } from "@/components/site/item-frame";
import type { ItemPageNeighbours } from "@/lib/item-pages/families";
import { isoHref } from "@/lib/item-pages/hrefs";
import { FIGURES } from "@/lib/isometric/catalogue";
import { Isometric } from "@/registry/dahomey/ui/isometric/isometric";
import { IsoDock, useIsoLook } from "./iso-dock";
import { IsoItemBody } from "./iso-item";
import "./isometric.css";

/** One figure's page: the figure live in the catalogue's look, its neighbours, the style dock. */
export function IsoItemView({ slug, around }: { slug: string; around: ItemPageNeighbours }) {
  const [look, setLook] = useIsoLook();
  const byHref = useMemo(() => new Map(FIGURES.map((f) => [isoHref(f.slug), f])), []);
  const figure = byHref.get(isoHref(slug))!;
  return (
    <ItemFrame
      className="iso-page"
      catalogue={{ href: "/isometriques", label: "Isométriques" }}
      around={around}
      thumb={(href) => {
        const f = byHref.get(href);
        return f ? <Isometric figure={f} variant={look.variant} strokeWidth={look.strokeWidth} color={look.color ?? undefined} mirror={look.mirror} aria-hidden className="size-full" /> : null;
      }}
    >
      <IsoItemBody figure={figure} look={look} />
      <IsoDock look={look} onChange={setLook} />
    </ItemFrame>
  );
}
