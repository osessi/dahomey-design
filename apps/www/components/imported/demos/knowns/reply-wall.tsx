"use client";

/**
 * Reply Wall demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ReplyWall } from "@/registry/dahomey/knowns/blocks/marketing/reply-wall";
import { face, PEOPLE } from "./_kit";

const posts = [
  { ...PEOPLE.koffi, avatar: face("Koffi"), text: "On a remplacé le journal d'exécution par la carte d'accord ce matin.\n\nLe support ne demande plus ce que l'agent a fait pendant la nuit.", date: "2026-11-24T09:12:00Z" },
  { ...PEOPLE.aicha, avatar: face("Aicha"), text: "La vue en couloirs m'a montré en deux secondes quel agent bloquait la livraison.", date: "2026-11-24T11:40:00Z" },
  { ...PEOPLE.nadia, avatar: face("Nadia"), verified: true, text: "Enfin une trace lisible. Chaque appel sur le même axe, les erreurs en clair.", date: "2026-11-25T08:02:00Z" },
  { ...PEOPLE.yao, avatar: face("Yao"), text: "Installé en dix minutes, adapté à notre thème sans rien toucher.", date: "2026-11-25T14:20:00Z" },
  { ...PEOPLE.fatou, avatar: face("Fatou"), text: "La fenêtre de contexte en cellules : on voit tout de suite ce qui la remplit.", date: "2026-11-26T10:15:00Z" },
  { ...PEOPLE.jules, avatar: face("Jules"), text: "Le bouton à maintenir pour les actions risquées a évité au moins une suppression ce mois-ci.", date: "2026-11-27T16:48:00Z" },
];

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <ReplyWall eyebrow="Le jour du lancement" title="Ce qu'ils en ont dit" lead="Des réponses à notre annonce, mot pour mot." posts={[...posts, ...posts.slice(0, 3)].map((p, i) => ({ ...p, id: `r${i}` }))} columns={3} height={560} noun="réponse" />
    </div>
  );
}
