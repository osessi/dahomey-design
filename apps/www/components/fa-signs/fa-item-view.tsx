"use client";

import { useMemo } from "react";
import { ItemFrame } from "@/components/site/item-frame";
import { SIGNS } from "@/lib/fa-signs/catalogue";
import type { ItemPageNeighbours } from "@/lib/item-pages/families";
import { faHref } from "@/lib/item-pages/hrefs";
import { FaSign } from "@/registry/dahomey/ui/fa-sign";
import { FaItemBody } from "./fa-item";
import "./fa-signs.css";

/** One Fa sign's page: drawn large, its names and exports, and the signs that share its right column. */
export function FaItemView({ around }: { around: ItemPageNeighbours }) {
  const byHref = useMemo(() => new Map(SIGNS.map((s) => [faHref(s.name), s])), []);
  const sign = byHref.get(around.entry.href)!;
  return (
    <ItemFrame
      className="fa-page"
      catalogue={{ href: "/signes-du-fa", label: "Signes du Fa" }}
      around={around}
      thumb={(href) => {
        const s = byHref.get(href);
        return s ? <FaSign sign={s.marks} size={56} className="text-muted-foreground" /> : null;
      }}
    >
      <FaItemBody sign={sign} />
    </ItemFrame>
  );
}
