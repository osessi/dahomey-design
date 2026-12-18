"use client";

/**
 * Changelog feed demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChangelogFeed } from "@/registry/dahomey/knowns/blocks/content/changelog-feed";

export default function Demo() {
  return (
    <div className="w-[900px]">
      <ChangelogFeed
        description="Nouveautés, améliorations et corrections."
        entries={[
          { id: "v3-2", version: "3.2.0", date: "2026-12-02", title: "Des plans que l'on peut autoriser", tags: ["new", "improved"], summary: "L'agent propose son plan ; vous l'autorisez, le modifiez ou le refusez avant qu'il ne commence.", media: { alt: "Un plan en attente d'accord", hue: 24 }, blocks: [{ type: "ul", items: ["Étapes soumises à accord", "Plan replié en une ligne"] }], links: [{ label: "Documentation", href: "#" }] },
          { id: "v3-1", version: "3.1.0", date: "2026-11-14", title: "Traces filtrables", tags: ["improved"], summary: "Filtrer par erreurs ou par appels lents, et mettre en avant le chemin critique." },
          { id: "v3-0-2", version: "3.0.2", date: "2026-11-03", title: "Corrections", tags: ["fixed"], blocks: [{ type: "ul", items: ["Le minuteur ne repart plus à zéro après une reconnexion.", "Les longues commandes passent à la ligne."] }] },
        ]}
      />
    </div>
  );
}
