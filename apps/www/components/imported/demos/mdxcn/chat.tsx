"use client";

/**
 * Conversation avec un agent demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Chat } from "@/registry/dahomey/mdxcn/chat/chat";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <Chat title="SESSION">
        <ul>
          <li>vous: quel graphique montre un retour arrière ?</li>
          <li>agent: La frise. Mettez en gras la ligne du retour arrière.</li>
          <li>
            agent: <em>lit graph-timeline.tsx</em>
          </li>
          <li>agent: Puis l'écart, pour ce que le retour arrière a changé.</li>
          <li>vous: et dans un README ?</li>
          <li>agent: Collez la version ASCII entre trois accents graves.</li>
        </ul>
      </Chat>
    </div>
  );
}
