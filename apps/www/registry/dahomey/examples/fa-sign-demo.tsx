"use client";

import * as React from "react";
import { FaSign } from "@/registry/dahomey/ui/fa-sign";

export default function FaSignDemo() {
  const [sign, setSign] = React.useState(0);

  return (
    <div className="grid justify-items-center gap-8">
      <button
        type="button"
        onClick={() => setSign((s) => (s + 37) % 256)}
        className="grid place-items-center rounded-xl bg-[var(--surface-1,var(--card))] p-8 text-primary"
        aria-label="Signe suivant"
      >
        <FaSign sign={sign} size="xl" />
      </button>
      <div className="flex items-end gap-5 text-muted-foreground">
        <FaSign sign={12} size="xs" />
        <FaSign sign={58} size="sm" />
        <FaSign sign={131} size="md" />
        <FaSign sign={200} size="lg" color="var(--brand-3,var(--primary))" />
      </div>
      <p className="text-xs text-muted-foreground">Signe {sign} sur 256 : clique dessus pour le transformer</p>
    </div>
  );
}
