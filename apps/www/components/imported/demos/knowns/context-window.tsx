"use client";

/**
 * Context window demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ContextWindow } from "@/registry/dahomey/knowns/context-window/context-window";

export default function Demo() {
  return (
    <div className="w-[520px]">
      <ContextWindow
        model="Modèle principal"
        limit={200_000}
        view="cells"
        segments={[
          { id: "system", label: "Consigne système", tokens: 6_200, kind: "system" },
          { id: "tools", label: "Définitions d'outils", tokens: 18_400, kind: "tools" },
          { id: "history", label: "Conversation", tokens: 84_000, kind: "history" },
          {
            id: "files",
            label: "Fichiers",
            tokens: 0,
            kind: "files",
            parts: [
              { id: "f1", label: "use-cart.ts", tokens: 4_800 },
              { id: "f2", label: "checkout.spec.ts", tokens: 3_100 },
              { id: "f3", label: "note-resiliation.md", tokens: 2_600 },
            ],
          },
          { id: "output", label: "Réserve de sortie", tokens: 16_000, kind: "output" },
        ]}
        history={[22_000, 41_000, 58_000, 77_000, 96_000, 54_000, 81_000, 108_000, 125_000]}
        onCompact={() => {}}
        onRemove={() => {}}
        onNewChat={() => {}}
      />
    </div>
  );
}
