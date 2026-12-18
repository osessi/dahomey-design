"use client";

/**
 * Agent cursors demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AgentCursors } from "@/registry/dahomey/knowns/agent-cursors/agent-cursors";
import type { Actor } from "@/registry/dahomey/knowns/lib/types";

const actors: Actor[] = [
  { id: "relecteur", type: "agent", label: "Relecteur", state: "busy", activity: "Corrige un chiffre", spend: 0.04 },
  { id: "maquettiste", type: "agent", label: "Maquettiste", state: "busy", activity: "Redimensionne la capture", spend: 0.02 },
];

export default function Demo() {
  return (
    <div className="w-[900px]">
      <AgentCursors
        actors={actors}
        motion="calm"
        doc={{
          path: "Boutique / Versions / 3.2",
          blocks: [
            { id: "b1", type: "heading", level: 1, text: "Version 3.2 : paiement en deux clics" },
            { id: "b2", type: "paragraph", text: "Le nouveau tunnel réduit l'abandon de panier : 5 000 commandes ont déjà été passées pendant la bêta fermée." },
            { id: "b3", type: "bullet", text: "Le panier se charge avant le bouton Payer." },
            { id: "b4", type: "bullet", text: "Les reçus partent par courriel en moins d'une minute." },
          ],
        }}
        suggestions={[{ id: "s1", agentId: "relecteur", blockId: "b2", range: [47, 52], insert: "50 000" }]}
        comments={[{ id: "c1", agentId: "relecteur", blockId: "b4", text: "Préciser le délai réel mesuré ?" }]}
        presence={{ relecteur: { target: "s1", action: "Corrige le chiffre" }, maquettiste: { target: "b3", action: "Relit la liste" } }}
        onAccept={() => {}}
        onReject={() => {}}
      />
    </div>
  );
}
