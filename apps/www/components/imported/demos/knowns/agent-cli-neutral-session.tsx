"use client";

/**
 * Neutral CLI Session demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { NeutralSession } from "@/registry/dahomey/knowns/agent-cli-neutral/neutral-session";
import { NeutralMessage, NeutralPrompt, NeutralStatus, NeutralThinking, NeutralTodos, NeutralToolCall } from "@/registry/dahomey/knowns/agent-cli-neutral/neutral-parts";

export default function Demo() {
  return (
    <div className="w-[760px]">
      <NeutralSession agent="Agent" model="modèle par défaut" cwd="~/dahomey/boutique">
        <NeutralMessage role="user" text="Le test de paiement échoue une fois sur trois. Trouve pourquoi." />
        <NeutralThinking elapsed={4200} done text="Probablement une course entre le panier et le bouton Payer." />
        <NeutralTodos
          items={[
            { title: "Reproduire l'échec en local", state: "done" },
            { title: "Attendre le chargement du panier", state: "active" },
            { title: "Relancer la suite complète" },
          ]}
        />
        <NeutralToolCall tool="Lire" args="src/panier/use-cart.ts" summary="148 lignes" />
        <NeutralToolCall
          tool="Modifier"
          args="tests/checkout.spec.ts"
          diff={{ path: "tests/checkout.spec.ts", before: "await page.click('#payer');\n", after: "await expect(page.getByTestId('panier')).toBeVisible();\nawait page.click('#payer');\n" }}
        />
        <NeutralToolCall tool="Terminal" args="pnpm test checkout --repeat 20" state="running" output={"✓ 14 réussis\n…"} streaming />
        <NeutralMessage role="agent" text="Le bouton était cliqué avant que `useCart` ait fini de charger : j'attends maintenant le panier." />
        <NeutralPrompt placeholder="Écrivez une consigne, / pour les commandes" readOnly />
        <NeutralStatus segments={[{ id: "m", label: "modèle par défaut", tone: "model" }, { id: "c", label: "~/dahomey/boutique", tone: "cwd" }, { id: "t", label: "18,4 k jetons", tone: "muted" }]} />
      </NeutralSession>
    </div>
  );
}
