/**
 * Réglages du profil, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ProfileForm } from "./profile-form";
import { SettingsShell } from "./settings-shell";

export function SettingsPage() {
  return (
    <SettingsShell
      current="profile"
      title="Profile"
      description="Manage how you appear in Kestrel and how we contact you."
    >
      <ProfileForm />
    </SettingsShell>
  );
}
