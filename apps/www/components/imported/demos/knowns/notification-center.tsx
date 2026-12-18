"use client";

/**
 * Notification center demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { NotificationPanel } from "@/registry/dahomey/knowns/blocks/application/notification-center";
import { face } from "./_kit";

const now = Date.now();
const min = 60_000;

export default function Demo() {
  return (
    <div className="w-[420px] rounded-xl bg-popover">
      <NotificationPanel
        now={now}
        timeZone="Africa/Porto-Novo"
        items={[
          { id: "1", type: "agent", at: now - 2 * min, title: "Publier la note dans #produit ?", body: "L'agent de rédaction attend votre accord.", actor: { name: "Rédaction", agent: true }, state: "needs-approval", actions: [{ id: "approve", label: "Autoriser", variant: "primary" }, { id: "deny", label: "Refuser" }] },
          { id: "2", type: "mention", at: now - 25 * min, title: "Aïcha vous a mentionné", body: "« On peut citer la cohorte d'octobre ? »", actor: { name: "Aïcha Bello", src: face("Aicha") } },
          { id: "3", type: "agent", at: now - 70 * min, title: "Déploiement de la v3.2 échoué", body: "Le test de fumée a échoué sur /paiement.", actor: { name: "Mise en production", agent: true }, state: "failed" },
          { id: "4", type: "update", at: now - 26 * 60 * min, title: "Nouvelle version des traces", body: "Filtrer par erreurs et par appels lents.", read: true },
        ]}
        onRead={() => {}}
        onReadAll={() => {}}
        onAction={() => {}}
        onOpen={() => {}}
      />
    </div>
  );
}
