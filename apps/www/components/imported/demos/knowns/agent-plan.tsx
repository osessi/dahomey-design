"use client";

/**
 * Agent plan demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AgentPlan } from "@/registry/dahomey/knowns/agent-plan/agent-plan";

const startedAt = Date.now() - 42_000;

export default function Demo() {
  return (
    <div className="w-[520px]">
      <AgentPlan
        title="Corriger le test de paiement instable"
        goal="checkout.spec.ts échoue environ une fois sur trois en intégration continue."
        steps={[
          { id: "repro", title: "Reproduire l'échec en local", status: "done", steps: [{ id: "loop", title: "Lancer checkout.spec.ts 20 fois", status: "done" }] },
          { id: "patch", title: "Corriger la course dans useCart", replacedBy: "wait" },
          { id: "wait", title: "Attendre le chargement du panier", status: "active", startedAt },
          { id: "pr", title: "Ouvrir une demande de fusion en brouillon", gate: { detail: "git push origin fix/checkout-flaky" } },
        ]}
      />
    </div>
  );
}
