"use client";

/**
 * Settings: security demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GitBranch, KeyRound, Mail } from "lucide-react";
import { SecuritySettings } from "@/registry/dahomey/knowns/blocks/settings/settings-security";

const now = Date.now();

export default function Demo() {
  return (
    <div className="w-[760px]">
      <SecuritySettings
        now={now}
        locale="fr-FR"
        logins={[
          { id: "email", label: "Code par courriel", icon: <Mail />, connected: true, account: "aicha@atlantique-fret.example" },
          { id: "sso", label: "Authentification unique", icon: <KeyRound />, connected: false },
          { id: "git", label: "Compte de code", icon: <GitBranch />, connected: true, account: "aichab" },
        ]}
        sessions={[
          { id: "s1", device: "Ordinateur · Navigateur", location: "Cotonou, Bénin", lastActive: now, current: true },
          { id: "s2", device: "Téléphone · Application", location: "Cotonou, Bénin", lastActive: now - 3 * 3600_000 },
          { id: "s3", device: "Tablette · Navigateur", location: "Lomé, Togo", lastActive: now - 6 * 86_400_000 },
        ]}
        onConnect={async () => ({ ok: true })}
        onDisconnect={async () => ({ ok: true })}
        onSignOut={async () => ({ ok: true })}
        onSignOutOthers={async () => ({ ok: true })}
      />
    </div>
  );
}
