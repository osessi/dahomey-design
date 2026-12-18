"use client";

/**
 * Team settings demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TeamSettings } from "@/registry/dahomey/knowns/blocks/settings/settings-team";
import { face } from "./_kit";

export default function Demo() {
  return (
    <div className="w-[860px]">
      <TeamSettings
        teamName="Atlantique Fret"
        locale="fr-FR"
        currentUserId="m1"
        seats={{ limit: 6 }}
        members={[
          { id: "m1", name: "Aïcha Bello", email: "aicha@atlantique-fret.example", role: "owner", avatarUrl: face("Aicha"), joinedAt: "2026-03-02" },
          { id: "m2", name: "Koffi Mensah", email: "koffi@atlantique-fret.example", role: "admin", avatarUrl: face("Koffi"), joinedAt: "2026-04-11" },
          { id: "m3", name: "Nadia Houngbo", email: "nadia@atlantique-fret.example", role: "member", avatarUrl: face("Nadia"), joinedAt: "2026-09-20" },
        ]}
        invites={[{ email: "yao@atlantique-fret.example", role: "viewer", sentAt: Date.now() - 2 * 86_400_000 }]}
        onInvite={async () => ({ ok: true })}
        onRoleChange={async () => ({ ok: true })}
        onRemove={async () => ({ ok: true })}
        onResendInvite={async () => ({ ok: true })}
        onCancelInvite={async () => ({ ok: true })}
      />
    </div>
  );
}
