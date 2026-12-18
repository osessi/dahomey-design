"use client";

/**
 * Document reference, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  DocumentReference,
  type DocumentAnchor,
} from "../elements/document-reference";

const ANCHORS: readonly DocumentAnchor[] = [
  {
    page: 4,
    quote:
      "La zone de saisie gère son brouillon ; l'état parent qui le recopiait n'est plus lu.",
  },
  {
    page: 9,
    quote:
      "Chaque fil garde son propre emplacement, vidé au changement plutôt que réutilisé.",
  },
];

export function DocumentReferenceDemo() {
  const [activePage, setActivePage] = useState(4);

  return (
    <DocumentReference
      title="migration-0.14.pdf"
      pages={14}
      anchors={ANCHORS}
      activePage={activePage}
      onJump={setActivePage}
    />
  );
}
