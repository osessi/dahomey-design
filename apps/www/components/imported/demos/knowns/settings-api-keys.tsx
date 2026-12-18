"use client";

/**
 * API keys settings demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ApiKeysSettings } from "@/registry/dahomey/knowns/blocks/settings/settings-api-keys";

const now = Date.now();
const day = 86_400_000;

export default function Demo() {
  return (
    <div className="w-[860px]">
      <ApiKeysSettings
        now={now}
        locale="fr-FR"
        scopes={[
          { id: "runs:read", label: "Lire les exécutions" },
          { id: "runs:write", label: "Lancer des exécutions" },
          { id: "billing:read", label: "Lire la facturation" },
        ]}
        keys={[
          { id: "k1", name: "Production", prefix: "dh_live", last4: "9f4a", scopes: ["runs:read", "runs:write"], env: "live", createdAt: now - 40 * day, lastUsedAt: now - 3_600_000, createdBy: "Koffi Mensah", usage: [12, 18, 9, 22, 30, 27, 34] },
          { id: "k2", name: "Intégration continue", prefix: "dh_test", last4: "02bd", scopes: ["runs:read"], env: "test", createdAt: now - 12 * day, lastUsedAt: now - 2 * day },
          { id: "k3", name: "Ancien script", prefix: "dh_live", last4: "77c1", scopes: ["billing:read"], env: "live", createdAt: now - 200 * day, lastUsedAt: now - 120 * day },
        ]}
        onCreate={async () => ({ ok: false, error: "Démo : aucune clé créée." })}
        onRevoke={async () => ({ ok: true })}
      />
    </div>
  );
}
