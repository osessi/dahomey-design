"use client";

/**
 * AI answer demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AiAnswer } from "@/registry/dahomey/knowns/ai-answer/ai-answer";

const TEXT = `Prenez **Tasklane** si l'équipe dépasse 20 personnes : le prix par siège baisse à partir de 25 sièges [1], et l'import depuis votre outil actuel garde l'historique [2].

- Ticketry reste moins cher sous 15 sièges [1].
- Les deux proposent l'authentification unique, mais seulement dans l'offre Entreprise chez Ticketry [3].`;

export default function Demo() {
  return (
    <div className="w-[620px]">
      <AiAnswer
        question="Quel outil de suivi choisir pour l'équipe ?"
        status="done"
        text={TEXT}
        sources={[
          { site: "Notes internes", title: "Revue des tarifs 2026", url: "#", excerpt: "Tasklane : 9 € par siège, 7 € à partir de 25 sièges." },
          { site: "Documentation", title: "Importer depuis un autre outil", url: "#" },
          { site: "Comparatif", title: "Sécurité et authentification unique", url: "#" },
        ]}
        steps={[
          { label: "Prix et sièges comparés", state: "done" },
          { label: "Guides d'import lus", state: "done" },
        ]}
        suggestions={["Comparer Tasklane et Ticketry sur 30 sièges", "Combien coûte la migration ?"]}
        onSuggestion={() => {}}
        onRegenerate={() => {}}
        onFeedback={() => {}}
        meta="Répondu en 3,4 s"
      />
    </div>
  );
}
