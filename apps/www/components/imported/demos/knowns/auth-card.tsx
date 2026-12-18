"use client";

/**
 * Auth card demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AuthCard } from "@/registry/dahomey/knowns/blocks/auth/auth-card";

export default function Demo() {
  return (
    <div className="w-[420px]">
      <AuthCard
        mode="sign-in"
        onModeChange={() => {}}
        delivery="code"
        onSendCode={async () => ({ ok: true as const })}
        onVerify={async () => ({ ok: true as const })}
        terms={<>En continuant, vous acceptez les conditions et la politique de confidentialité.</>}
      />
    </div>
  );
}
