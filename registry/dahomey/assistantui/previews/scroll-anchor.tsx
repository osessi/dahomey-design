"use client";

/**
 * Scroll anchor, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useCallback, useContext } from "react";
import {
  ScrollAnchor,
  type ScrollAnchorMessage,
} from "../elements/scroll-anchor";
import { DemoStageContext } from "./demo-stage";

const MESSAGES: ScrollAnchorMessage[] = [
  { role: "user", text: "Pourquoi le fil saute-t-il pendant la réponse ?" },
  {
    role: "assistant",
    text: "La vue reste collée en bas seulement si vous y êtes déjà : un changement de mise en page en cours de réponse ne vous fait jamais perdre votre place.",
  },
  { role: "user", text: "Et si je remonte pour relire un passage ?" },
  {
    role: "assistant",
    text: "Le suivi se met en pause. Le texte continue d'arriver plus bas sans bouger votre position.",
  },
  { role: "user", text: "Comment redescendre vite ?" },
  {
    role: "assistant",
    text: "Une pastille apparaît dès que du contenu arrive hors de vue. Un clic et le suivi reprend.",
  },
  {
    role: "assistant",
    text: "C'est exactement ce que fait ce composant pour vous.",
  },
];

export function ScrollAnchorDemo() {
  const stage = useContext(DemoStageContext);
  const handleSettled = useCallback(() => stage?.setPlaying(false), [stage]);

  return (
    <ScrollAnchor
      messages={MESSAGES}
      paused={stage?.stopped ?? false}
      onSettled={handleSettled}
    />
  );
}
