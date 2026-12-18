"use client";

/**
 * Ghost text demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { GhostText } from "@/registry/dahomey/knowns/ghost-text/ghost-text";

const FULL = "Bonjour Koffi, merci pour l'appel de ce matin. Comme convenu, je vous envoie la proposition d'ici vendredi.";

export default function Demo() {
  const [value, setValue] = useState("Bonjour Koffi, merci pour l'appel");
  const suggestion = FULL.startsWith(value) && value.length < FULL.length ? FULL.slice(value.length) : null;
  return (
    <div className="w-[520px]">
      <GhostText multiline rows={4} value={value} onChange={setValue} suggestion={suggestion} aria-label="Message" />
    </div>
  );
}
