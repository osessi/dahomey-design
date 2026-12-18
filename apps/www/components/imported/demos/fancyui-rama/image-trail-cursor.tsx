"use client";

/**
 * Traînée de photos qui suit le curseur demo, from Fancy UI (https://fancy-ui.rama.app).
 * Copyright (c) 2025 RamaHerbin. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { ImageTrailCursor } from "@/registry/dahomey/fancyui-rama/image-trail-cursor/ImageTrailCursor";
import type { VariantType } from "@/registry/dahomey/fancyui-rama/image-trail-cursor/trail-variants";

const images = ["ganvie-pirogue", "cotonou-plage", "abomey-bougainvillier", "ganvie-maison", "kente-metier", "ganvie-mangrove"].map(
  (n) => `/demo-media/photos/${n}.webp`,
);

const variants: { type: VariantType; label: string }[] = [
  { type: "type1", label: "Fondu" },
  { type: "type3", label: "Envol" },
  { type: "type4", label: "Élan" },
  { type: "type5", label: "Rotation" },
  { type: "type7", label: "Pile" },
  { type: "type8", label: "Perspective" },
  { type: "pixelated", label: "Pixels" },
  { type: "fall", label: "Chute" },
  { type: "gravity", label: "Gravité" },
  { type: "venetian", label: "Persienne" },
  { type: "curtain", label: "Rideau" },
  { type: "hexagon", label: "Hexagones" },
];

export default function Preview() {
  const [variant, setVariant] = useState<VariantType>("type1");
  return (
    <div className="absolute inset-0 flex flex-col gap-3 p-6">
      <div className="flex flex-wrap gap-1.5">
        {variants.map((v) => (
          <button
            key={v.type}
            type="button"
            aria-pressed={variant === v.type}
            className={`rounded-md px-2.5 py-1 text-xs transition-colors ${variant === v.type ? "bg-primary text-primary-foreground" : "bg-surface-2 text-foreground hover:bg-surface-3"}`}
            onClick={() => setVariant(v.type)}
          >
            {v.label}
          </button>
        ))}
      </div>
      <div className="relative min-h-0 flex-1 cursor-crosshair overflow-hidden rounded-xl bg-surface-1">
        <ImageTrailCursor images={images} variant={variant} />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <p className="text-lg font-medium text-muted-foreground select-none">Passez le curseur ici</p>
        </div>
      </div>
    </div>
  );
}
