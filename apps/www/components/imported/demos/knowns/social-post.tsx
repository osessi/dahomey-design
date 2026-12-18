"use client";

/**
 * Social Post demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SocialPost } from "@/registry/dahomey/knowns/social-post";
import { face } from "./_kit";

export default function Demo() {
  return (
    <div className="grid w-[460px] gap-3">
      <SocialPost name="Aïcha Bello" handle="aichab" avatar={face("Aicha")} verified text={"On a remplacé le journal d'exécution par la carte d'accord ce matin.\n\nLe support ne demande plus ce que l'agent a fait pendant la nuit. Rien que ça valait l'après-midi."} date="2026-11-24T09:12:00Z" />
      <SocialPost name="Koffi Mensah" handle="koffi_m" avatar={face("Koffi")} text="La vue en couloirs m'a montré en deux secondes quel agent bloquait la livraison." date="2026-11-24T11:40:00Z" size="compact" />
    </div>
  );
}
