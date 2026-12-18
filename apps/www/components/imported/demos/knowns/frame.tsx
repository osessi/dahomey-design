"use client";

/**
 * Frame demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FrameCell, FrameGrid, FrameRoot, FrameSection } from "@/registry/dahomey/knowns/blocks/marketing/frame";
import { AgentLoader } from "@/registry/dahomey/knowns/agent-loader/agent-loader";

const CELLS = [
  { phase: "search", label: "Recherche", title: "Il cherche", text: "Les sources sont citées, chacune ouvrable." },
  { phase: "write", label: "Rédaction", title: "Il écrit", text: "Dans le ton de l'équipe, relu avant envoi." },
  { phase: "wait", label: "En attente", title: "Il demande", text: "Rien ne part sans votre accord." },
] as const;

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <FrameRoot>
        <FrameSection ticks>
          <h2 className="text-3xl font-semibold tracking-tight">Un agent, trois gestes</h2>
          <p className="mt-2 max-w-lg text-muted-foreground">Une page de lancement construite sur un cadre au trait fin.</p>
        </FrameSection>
        <FrameSection pad="none" ticks>
          <FrameGrid cols={3} ticks>
            {CELLS.map((c) => (
              <FrameCell key={c.title}>
                <AgentLoader phase={c.phase} label={c.label} />
                <h3 className="mt-6 font-semibold">{c.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{c.text}</p>
              </FrameCell>
            ))}
          </FrameGrid>
        </FrameSection>
        <FrameSection tone="muted">
          <p className="text-lg font-medium">Commencez par un seul agent, cette semaine.</p>
        </FrameSection>
      </FrameRoot>
    </div>
  );
}
