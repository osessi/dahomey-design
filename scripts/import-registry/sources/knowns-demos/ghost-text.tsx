"use client";

import { useState } from "react";
import { GhostText } from "@/components/ui/knowns/ghost-text/ghost-text";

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
