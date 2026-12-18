"use client";

/**
 * Password strength demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { PasswordField } from "@/registry/dahomey/knowns/password-field";
import { PasswordStrength } from "@/registry/dahomey/knowns/password-strength";

export default function Demo() {
  const [pw, setPw] = useState("Kora-2026");
  const [shown, setShown] = useState(true);
  return (
    <div className="grid w-[380px] gap-3">
      <label className="grid gap-1.5 text-sm font-medium" htmlFor="kn-pw">
        Mot de passe
        <PasswordField id="kn-pw" purpose="new" value={pw} onChange={(e) => setPw(e.target.value)} revealed={shown} onRevealedChange={setShown} />
      </label>
      <PasswordStrength value={pw} userInputs={["aicha@atlantique-fret.example", "Aïcha"]} onGenerate={(next) => (setPw(next), setShown(true))} />
    </div>
  );
}
