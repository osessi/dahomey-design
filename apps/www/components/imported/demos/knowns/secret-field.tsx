"use client";

/**
 * Secret field demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SecretField } from "@/registry/dahomey/knowns/secret-field/secret-field";

export default function Demo() {
  return (
    <div className="grid w-[460px] gap-4">
      <SecretField label="Clé de production" value="dh_live_7Qx2Lm9Pz4Rt8Wc1Vb6Nf3Ka5Hd09f4a" revealMode="hold" />
      <SecretField label="Jeton de session" value="eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhaWNoYSJ9.Zk3x02bd" revealMode="toggle" revealTimeout={5000} />
    </div>
  );
}
