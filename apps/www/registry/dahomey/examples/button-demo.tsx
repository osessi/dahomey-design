"use client";

import * as React from "react";
import { Button } from "@/registry/dahomey/ui/button";

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export default function ButtonDemo() {
  const [saving, setSaving] = React.useState(false);
  const [sent, setSent] = React.useState(0);

  function save() {
    setSaving(true);
    window.setTimeout(() => setSaving(false), 1800);
  }

  return (
    <div className="grid justify-items-center gap-8">
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Button shortcut="mod+Enter" onClick={() => setSent((n) => n + 1)}>
          Continuer
        </Button>
        <Button variant="secondary">Secondaire</Button>
        <Button variant="tonal">Tonal</Button>
        <Button variant="silver">Argent</Button>
        <Button variant="soft">Doux</Button>
        <Button variant="ghost">Fantôme</Button>
        <Button variant="outline">Contour</Button>
        <Button variant="link">
          En savoir plus <ArrowIcon />
        </Button>
        <Button variant="icon" aria-label="Ajouter">
          <PlusIcon />
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Button size="xs">Très petit</Button>
        <Button size="sm">Petit</Button>
        <Button size="md">Moyen</Button>
        <Button size="lg">Grand</Button>
        <Button loading={saving} onClick={save} variant="tonal">
          {saving ? "Enregistrement" : "Enregistrer"}
        </Button>
        <Button disabled variant="soft">
          Désactivé
        </Button>
      </div>
      <p aria-live="polite" className="h-4 text-xs text-muted-foreground">
        {sent > 0 ? `Continuer pressé ${sent} fois` : "Essaie le raccourci affiché sur Continuer"}
      </p>
    </div>
  );
}
