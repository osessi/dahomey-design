"use client";

/**
 * Message queue, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  MessageQueue,
  type QueuedMessage,
} from "../elements/message-queue";

const INITIAL: QueuedMessage[] = [
  { id: "a", text: "Ajoute aussi une note de version" },
  { id: "b", text: "Puis lance tous les tests" },
  { id: "c", text: "Et ouvre la demande de fusion quand tout est vert" },
];

export function MessageQueueDemo() {
  const [queued, setQueued] = useState(INITIAL);

  return (
    <MessageQueue
      running="Corriger le convertisseur et ajouter une garde"
      queued={queued}
      onCancel={(id) =>
        setQueued((current) => {
          const next = current.filter((message) => message.id !== id);
          return next.length > 0 ? next : INITIAL;
        })
      }
    />
  );
}
