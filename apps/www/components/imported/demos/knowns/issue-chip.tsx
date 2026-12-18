"use client";

/**
 * Issue Chip demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { IssueChip } from "@/registry/dahomey/knowns/issue-chip";

const ROWS = [
  { text: "Le bouton Payer s'active avant le panier", issue: { id: "BOU-142", title: "Course entre panier et paiement", status: "in-progress" as const, assignee: "Koffi" } },
  { text: "Reçus envoyés en double", issue: { id: "BOU-139", title: "Doublon d'envoi des reçus", status: "in-review" as const } },
  { text: "Traduire la page tarifs", issue: { id: "SITE-88", title: "Page tarifs en anglais", status: "done" as const } },
  { text: "Ajouter un export CSV des traces", issue: null },
];

export default function Demo() {
  return (
    <ul className="grid w-[600px] gap-3 rounded-xl bg-card p-4 text-sm">
      {ROWS.map((r) => (
        <li key={r.text} data-issue-row className="flex items-center gap-3">
          <span className="min-w-0 flex-1">{r.text}</span>
          <IssueChip issue={r.issue} onOpen={() => {}} onCreate={() => {}} />
        </li>
      ))}
    </ul>
  );
}
