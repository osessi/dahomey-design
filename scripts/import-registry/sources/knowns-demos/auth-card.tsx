"use client";

import { AuthCard } from "@/components/ui/knowns/blocks/auth/auth-card";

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
