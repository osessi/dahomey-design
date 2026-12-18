"use client";

import { Segmented } from "@/components/home/segmented";
import { ItemFrame } from "@/components/site/item-frame";
import type { ItemPageNeighbours } from "@/lib/item-pages/families";
import type { IlluIndexEntry } from "@/lib/illustrations/types";
import { IlluArt } from "./illu-art";
import { COLOR_OPTIONS, useIlluThemed } from "./illu-themed";
import { IlluItemBody } from "./illu-item";
import "./illustrations.css";

/** One illustration's page: the drawing large, its actions, and the neighbours from its library. */
export function IlluItemView({ entry, around, thumbs }: { entry: IlluIndexEntry; around: ItemPageNeighbours; thumbs: Record<string, IlluIndexEntry> }) {
  const [themed, setThemed] = useIlluThemed();
  return (
    <ItemFrame
      className="illu-page"
      catalogue={{ href: "/illustrations", label: "Illustrations libres" }}
      around={around}
      thumb={(href) => (thumbs[href] ? <IlluArt entry={thumbs[href]} themed={themed} className="illu-paper size-full p-2" /> : null)}
    >
      <IlluItemBody entry={entry} themed={themed} />
      {!!entry.accents?.length && (
        <div className="mt-3 flex justify-end">
          <Segmented label="Couleurs" options={COLOR_OPTIONS} value={themed ? "theme" : "original"} onChange={(v) => setThemed(v === "theme")} />
        </div>
      )}
    </ItemFrame>
  );
}
