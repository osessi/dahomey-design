"use client";

/**
 * Zone de commentaires demo, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CommentBox } from "@/registry/dahomey/editorcn/templates/comment-box";
import { PEOPLE, ago, doc, text } from "./people";

const [aicha, koffi, nadia, romaric, fifame] = PEOPLE;
const person = (p: (typeof PEOPLE)[number]) => ({ avatar: p.avatar, description: p.description, id: p.id, name: p.label });

const COMMENTS = [
  {
    author: person(aicha),
    content: doc(text("La nouvelle barre d'outils est bien plus légère. Peut-on avoir un "), text("raccourci pour les tableaux", "bold"), text(" à la prochaine version ?")),
    createdAt: ago(180),
    id: "c1",
    reactions: [{ count: 3, emoji: "👍" }, { count: 1, emoji: "🎉", reacted: true }],
    replies: [
      { author: person(koffi), content: doc(text("+1, les tableaux sont ce qui me manque le plus.")), createdAt: ago(150), id: "c1-r1", reactions: [{ count: 2, emoji: "👍" }] },
      { author: person(fifame), content: doc(text("@Koffi Mensah "), text("pareil", "italic"), text(". Je peux aider à tester.")), createdAt: ago(40), id: "c1-r2" },
    ],
  },
  { author: person(romaric), content: doc(text("D'accord. J'aimerais aussi "), text("Mod+Shift+T", "code"), text(" pour insérer un tableau 3×3 sans passer par la fenêtre.")), createdAt: ago(95), id: "c2", reactions: [{ count: 2, emoji: "👀" }] },
  { author: person(nadia), content: doc(text("Ajouté à la feuille de route. Je partage une première version "), text("vendredi", "italic"), text(".")), createdAt: ago(12), id: "c3" },
];

export default function Demo() {
  return <CommentBox className="w-full" currentUser={{ avatar: fifame.avatar, id: fifame.id, name: fifame.label }} initialComments={COMMENTS} />;
}
