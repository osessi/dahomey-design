"use client";

/**
 * Related Links demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { IssueStatusGlyph } from "@/registry/dahomey/knowns/issue-chip";
import { RelatedLinks } from "@/registry/dahomey/knowns/related-links";

export default function Demo() {
  return (
    <div className="w-[340px] rounded-xl bg-card p-4">
      <RelatedLinks
        heading="Liens"
        headingLevel={3}
        groups={[
          { id: "blocked-by", label: "Bloqué par", tone: "attention", items: [{ id: "BOU-139", key: "BOU-139", title: "Doublon d'envoi des reçus", href: "#", status: <IssueStatusGlyph status="in-review" />, statusLabel: "En revue" }] },
          { id: "blocks", label: "Bloque", items: [{ id: "BOU-150", key: "BOU-150", title: "Version 3.2", href: "#", status: <IssueStatusGlyph status="todo" />, statusLabel: "À faire" }] },
          {
            id: "related",
            label: "Lié",
            items: [
              { id: "BOU-120", key: "BOU-120", title: "Refonte du panier", href: "#", status: <IssueStatusGlyph status="done" />, statusLabel: "Terminé", done: true },
              { id: "DOC-12", key: "DOC-12", title: "Note sur la résiliation", href: "#" },
            ],
          },
        ]}
        onRemove={() => {}}
      />
    </div>
  );
}
