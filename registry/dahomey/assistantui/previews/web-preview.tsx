"use client";

/**
 * Web preview, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { WebPreview } from "../elements/web-preview";
import { useStoryPhases } from "./hooks/use-demo";

const PHASES = [1500, 0] as const;

export function WebPreviewDemo() {
  const { phase } = useStoryPhases(PHASES);

  return (
    <WebPreview origin="apercu.example.com" loading={phase === 0}>
      <div className="flex flex-col gap-3 p-5">
        <span className="text-[15px] font-medium tracking-tight">
          Bilan du trimestre
        </span>
        <span className="text-foreground/55 text-xs leading-relaxed">
          Contenu de démonstration. L'élément ne dessine que le cadre ; dans une
          vraie application, vous lui passez un cadre isolé qui sépare le contenu
          écrit par le modèle du reste de la page.
        </span>
        <div className="flex gap-1.5">
          {[62, 38, 84, 51].map((height, i) => (
            <span
              key={i}
              className="w-6 rounded-t bg-primary/70"
              style={{ height: `${height * 0.4}px` }}
            />
          ))}
        </div>
      </div>
    </WebPreview>
  );
}
