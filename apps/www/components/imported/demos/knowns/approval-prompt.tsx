"use client";

/**
 * Approval prompt demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ApprovalPrompt } from "@/registry/dahomey/knowns/approval-prompt/approval-prompt";
import { TEAM } from "./_kit";

const now = Date.now();

export default function Demo() {
  return (
    <div className="w-[560px]">
      <ApprovalPrompt
        actors={TEAM}
        live={false}
        detailAs="text"
        approvals={[
          { id: "a1", actor: "redaction", title: "Publier la note dans #produit", detail: "La résiliation culmine au 2e mois (31 %), quand la première facture tombe sans relance d'usage.", requestedAt: now - 40_000 },
          { id: "a2", actor: "analyse", title: "Créer un index sur resiliations.mois", requestedAt: now - 300_000, decision: "approved", decidedAt: now - 280_000 },
        ]}
        labels={{ approve: "Autoriser", deny: "Refuser", edit: "Modifier", wantsTo: "souhaite", approved: "Autorisé", denied: "Refusé", region: "Demandes d'accord" }}
      />
    </div>
  );
}
