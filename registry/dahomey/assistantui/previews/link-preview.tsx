"use client";

/**
 * Link preview, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LinkPreview } from "../elements/link-preview";

export function LinkPreviewDemo() {
  return (
    <LinkPreview
      href="https://code.example.com/atelier/canevas"
      title="Canevas partagé"
      description="Un document qu'on rédige à deux, à côté de la conversation."
      image="/demo-media/photos/ganvie-lac.webp"
      imageAlt="Le lac de Ganvié au petit matin"
      siteName="code.example.com"
    />
  );
}

export function LinkPreviewCompactDemo() {
  return (
    <LinkPreview
      href="https://docs.example.com/exemples/historique"
      title="Historique des conversations"
      description="Garder les conversations d'une visite à l'autre."
      image="/demo-media/photos/cotonou-plage.webp"
      imageAlt="La plage de Cotonou"
      siteName="docs.example.com"
      favicon="/icon.png"
      layout="compact"
    />
  );
}
