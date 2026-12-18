"use client";

/**
 * Card deck demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: a deck of objects, Dahomey's own 3D renders.
import { CardDeck } from "@/registry/dahomey/hairline/card-deck";

const objects = [
  { id: "djembe", title: "Djembé", kind: "Percussion", note: "Peau de chèvre, fût sculpté d'une pièce.", src: "/demo-media/objets/djembe.webp" },
  { id: "kora", title: "Kora", kind: "Cordes", note: "Vingt et une cordes sur une calebasse.", src: "/demo-media/objets/kora.webp" },
  { id: "masque", title: "Masque", kind: "Cérémonie", note: "Bois teinté, porté pour les fêtes.", src: "/demo-media/objets/mask.webp" },
  { id: "calebasse", title: "Calebasse", kind: "Usage", note: "Gravée à la main, pour servir et garder.", src: "/demo-media/objets/calabash.webp" },
];

export default function Demo() {
  return (
    <div className="w-[300px]">
      <CardDeck
        label="Objets"
        height={360}
        items={objects}
        getLabel={(card) => card.title}
        renderCard={(card) => (
          <div className="flex h-full flex-col">
            <div className="grid flex-1 place-items-center bg-surface-2">
              <img src={card.src} alt="" className="size-48 object-contain" draggable={false} />
            </div>
            <div className="p-5">
              <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">{card.kind}</p>
              <h3 className="mt-1 text-lg font-semibold tracking-tight text-foreground">{card.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{card.note}</p>
            </div>
          </div>
        )}
      />
    </div>
  );
}
