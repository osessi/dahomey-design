/**
 * Membres de l'équipe, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TeamMembers } from "./team-members";

export function TeamPage() {
  return (
    <div className="flex min-h-svh items-start justify-center bg-background px-4 py-6 sm:px-6 sm:py-8">
      <div className="w-full max-w-4xl">
        <TeamMembers />
      </div>
    </div>
  );
}
