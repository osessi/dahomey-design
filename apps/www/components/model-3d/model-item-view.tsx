"use client";

import { useState } from "react";
import { ItemFrame } from "@/components/site/item-frame";
import type { ItemPageNeighbours } from "@/lib/item-pages/families";
import { findModel, modelPicture } from "@/lib/model-3d/catalog";
import type { Model3DPreset } from "@/registry/dahomey/ui/model-3d/motion";
import { ModelItemBody } from "./model-item";

/** One 3D model's page: live and large, its looks, exports and install command, then its family. */
export function ModelItemView({ slug, around }: { slug: string; around: ItemPageNeighbours }) {
  const [preset, setPreset] = useState<Model3DPreset>("auto");
  const model = findModel(slug)!;
  return (
    <ItemFrame
      catalogue={{ href: "/3d", label: "Objets 3D" }}
      around={around}
      // The studio pictures: one live WebGL model per page is enough.
      thumb={(href) => (
        // eslint-disable-next-line @next/next/no-img-element -- static PNG renders of the models
        <img src={modelPicture(href.slice(href.lastIndexOf("/") + 1))} alt="" loading="lazy" decoding="async" className="size-full object-contain p-2" />
      )}
    >
      <ModelItemBody model={model} preset={preset} onPreset={setPreset} />
    </ItemFrame>
  );
}
