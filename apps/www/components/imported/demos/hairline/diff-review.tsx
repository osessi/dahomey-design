"use client";

/**
 * Diff review demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: two paragraphs edited, to accept or reject change by change.
import { DiffReview } from "@/registry/dahomey/hairline/diff-review";
import "./_sounds";

export default function Demo() {
  return (
    <div className="w-[520px] max-w-full">
      <DiffReview
        changes={[
          {
            id: "intro",
            label: "Paragraphe 1",
            before: "Notre équipe livre une nouvelle version chaque mois, avec des notes détaillées.",
            after: "Notre équipe livre une nouvelle version chaque semaine, avec des notes courtes et claires.",
          },
          {
            id: "contact",
            label: "Paragraphe 2",
            before: "Pour toute question, écrivez-nous par courriel.",
            after: "Pour toute question, écrivez-nous ou ouvrez une discussion dans l'application.",
          },
        ]}
      />
    </div>
  );
}
