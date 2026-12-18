"use client";

import { useEffect, useState } from "react";
import { ItemFrame } from "@/components/site/item-frame";
import type { ItemPageNeighbours } from "@/lib/item-pages/families";
import { mascotBySlug, THIRD_PARTY_MASCOTS } from "@/lib/mascots/catalog";
import { MASCOT_MATERIALS, type MascotMaterial } from "@/registry/dahomey/ui/mascot/types";
import { Atelier, type MascotDraft } from "./mascots-page";

const isMaterial = (v: string | null): v is MascotMaterial => !!v && (MASCOT_MATERIALS as readonly string[]).includes(v);

/** One mascot's page: the atelier set on this character, then the others. */
export function MascotItemView({ slug, around }: { slug: string; around: ItemPageNeighbours }) {
  const character = mascotBySlug(slug)!;
  const [draft, setDraft] = useState<MascotDraft>({ slug, material: character.material, mood: "waving", color: null });
  // `?matiere=<material>`, from a gallery card in another material.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("matiere");
    if (isMaterial(wanted)) setDraft((d) => ({ ...d, material: wanted })); // eslint-disable-line react-hooks/set-state-in-effect -- read once from the URL after hydration
  }, []);
  return (
    <ItemFrame catalogue={{ href: "/mascottes", label: "Mascottes" }} around={around}>
      <header className="mb-5 max-w-[760px]">
        <h1 className="text-[30px] leading-tight font-semibold tracking-[-0.03em]">{character.name}</h1>
        <p className="mt-1.5 text-muted-foreground">
          {character.species}
          {THIRD_PARTY_MASCOTS[slug] ? ` (${THIRD_PARTY_MASCOTS[slug]})` : ""}. Dessinée en temps réel par WebGL, la mascotte suit le pointeur des
          yeux, ronronne quand on la caresse, sursaute au clic et s&apos;étire quand on la tire. Choisis sa matière, son humeur et sa couleur, puis
          copie son code ou télécharge-la en PNG.
        </p>
      </header>
      <Atelier character={character} draft={draft} onChange={setDraft} fixed />
    </ItemFrame>
  );
}
