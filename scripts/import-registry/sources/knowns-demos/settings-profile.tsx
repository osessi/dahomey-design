"use client";

import { ProfileSettings } from "@/components/ui/knowns/blocks/settings/settings-profile";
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
