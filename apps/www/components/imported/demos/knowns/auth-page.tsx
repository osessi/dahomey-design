"use client";

/**
 * Auth page demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AuthCard } from "@/registry/dahomey/knowns/blocks/auth/auth-card";
import { AuthPage } from "@/registry/dahomey/knowns/blocks/auth/auth-page";
import { DitherWave } from "@/registry/dahomey/knowns/blocks/backgrounds/dither-wave";

export default function Demo() {
  return (
    <div className="h-[720px] w-[1200px]">
      <AuthPage
        fill="parent"
        variant="split"
        logo={<span className="font-semibold tracking-tight">Dahomey</span>}
        aside={{
          eyebrow: "Espace de travail",
          headline: "Vos agents, sous vos yeux.",
          description: "Chaque exécution, chaque accord, chaque trace au même endroit.",
          points: [{ text: "Traces lisibles de bout en bout" }, { text: "Accords au clavier" }, { text: "Données hébergées en Europe" }],
          background: <DitherWave level={0.5} />,
        }}
        footer={<span className="text-xs text-muted-foreground">Conditions · Confidentialité · Aide</span>}
      >
        <AuthCard mode="sign-up" onModeChange={() => {}} delivery="code" onSendCode={async () => ({ ok: true as const })} onVerify={async () => ({ ok: true as const })} />
      </AuthPage>
    </div>
  );
}
