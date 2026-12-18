"use client";

/**
 * Profile settings demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ProfileSettings } from "@/registry/dahomey/knowns/blocks/settings/settings-profile";
import { face } from "./_kit";

export default function Demo() {
  return (
    <div className="w-[760px]">
      <ProfileSettings
        value={{ name: "Aïcha Bello", username: "aichab", email: "aicha@atlantique-fret.example", bio: "Opérations et logistique, Cotonou.", avatarUrl: face("Aicha") }}
        usernamePrefix="dahomey.design/"
        onSave={async () => ({ ok: true })}
        onAvatarRemove={async () => ({ ok: true })}
        onChangeEmail={() => {}}
      />
    </div>
  );
}
