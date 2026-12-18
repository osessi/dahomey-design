"use client";

import { useState } from "react";

import { IfaPanel } from "@/components/site/ifa-panel";
import type { ItemMeta } from "@/lib/registry/types";
import { Orb } from "@/registry/dahomey/ui/orb";

export function IfaDemo({ items }: { items: ItemMeta[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid gap-10">
      <section className="grid place-items-center gap-4 rounded-2xl bg-surface-1 p-10">
        <Orb state={open ? "listening" : "sleeping"} size={160} label="Demande à Ifa" onClick={() => setOpen(true)} />
        <p className="text-sm text-muted-foreground">Clique sur l’orbe.</p>
      </section>

      <section className="grid gap-3">
        <h2 className="font-mono text-xs tracking-wider text-muted-foreground uppercase">Carte de la barre latérale</h2>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex w-full max-w-[260px] items-center gap-3 rounded-xl bg-surface-1 p-2.5 text-left transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Orb state="listening" size={44} aria-hidden />
          <span className="grid min-w-0 gap-0.5">
            <b className="text-sm font-semibold">Demande à Ifa</b>
            <span className="truncate text-xs text-muted-foreground">« un bouton pour mon formulaire »</span>
          </span>
        </button>
      </section>

      <IfaPanel open={open} onOpenChange={setOpen} items={items} />
    </div>
  );
}
