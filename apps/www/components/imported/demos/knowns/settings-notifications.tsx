"use client";

/**
 * Notification settings demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { NotificationSettings } from "@/registry/dahomey/knowns/blocks/settings/settings-notifications";

export default function Demo() {
  return (
    <div className="w-[860px]">
      <NotificationSettings
        title="Notifications"
        description="Choisissez ce qui vous est envoyé, et par quel canal."
        channels={[
          { id: "email", label: "Courriel" },
          { id: "push", label: "Mobile" },
          { id: "app", label: "Dans l'app" },
        ]}
        events={[
          { id: "approval", label: "Demande d'accord", description: "Un agent attend votre décision.", group: "Agents", required: true },
          { id: "failed", label: "Exécution échouée", group: "Agents" },
          { id: "mention", label: "Mention", group: "Équipe" },
          { id: "invoice", label: "Nouvelle facture", group: "Facturation", channels: ["email"] },
        ]}
        value={{
          matrix: {
            approval: { email: true, push: true, app: true },
            failed: { email: true, push: false, app: true },
            mention: { email: false, push: true, app: true },
            invoice: { email: true },
          },
          digest: "weekly",
          quietHours: { enabled: true, from: "21:00", to: "07:30" },
        }}
        digest
        quietHours
        onSave={async () => ({ ok: true })}
      />
    </div>
  );
}
