"use client";

/**
 * Empty states demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Button } from "@/registry/dahomey/knowns/button";
import { EmptyInbox, NoAgents, NoResults, NoRuns } from "@/registry/dahomey/knowns/illustrations/empty-states";

export default function Demo() {
  return (
    <div className="grid w-[760px] grid-cols-2 gap-3">
      <div className="rounded-xl bg-card p-6">
        <NoRuns title="Aucune exécution" description="Lancez une consigne pour voir vos agents au travail." action={<Button size="sm" variant="secondary">Nouvelle consigne</Button>} />
      </div>
      <div className="rounded-xl bg-card p-6">
        <EmptyInbox title="Rien à valider" description="Les demandes d'accord des agents arriveront ici." />
      </div>
      <div className="rounded-xl bg-card p-6">
        <NoAgents compact title="Aucun agent" description="Ajoutez un agent à l'équipe." />
      </div>
      <div className="rounded-xl bg-card p-6">
        <NoResults compact title="Aucun résultat pour « prorata »" description="Essayez avec moins de mots." />
      </div>
    </div>
  );
}
