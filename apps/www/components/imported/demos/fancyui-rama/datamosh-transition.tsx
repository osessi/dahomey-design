"use client";

/**
 * Transition de page en datamosh demo, from Fancy UI (https://fancy-ui.rama.app).
 * Copyright (c) 2025 RamaHerbin. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useRef, useState } from "react";
import { DatamoshTransition, type DatamoshTransitionHandle } from "@/registry/dahomey/fancyui-rama/datamosh-transition/DatamoshTransition";

const pages = [
  { title: "Première page", body: "Appuyez sur le bouton pour passer à la page suivante." },
  { title: "Deuxième page", body: "La page a changé pendant que l'écran était couvert." },
];

export default function Preview() {
  const transition = useRef<DatamoshTransitionHandle>(null);
  const [current, setCurrent] = useState(0);
  const [busy, setBusy] = useState(false);

  async function navigate() {
    if (busy || !transition.current) return;
    setBusy(true);
    await transition.current.cover();
    setCurrent((c) => (c + 1) % pages.length);
    await transition.current.reveal();
    setBusy(false);
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <div className="relative flex h-80 w-full max-w-2xl flex-col items-center justify-center gap-4 overflow-hidden rounded-xl bg-surface-2 text-center text-foreground">
        <h3 className="text-3xl font-semibold tracking-tight">{pages[current].title}</h3>
        <p className="text-sm text-muted-foreground">{pages[current].body}</p>
        <button
          type="button"
          className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
          onClick={navigate}
          disabled={busy}
        >
          Page suivante
        </button>
        <DatamoshTransition ref={transition} contained />
      </div>
    </div>
  );
}
