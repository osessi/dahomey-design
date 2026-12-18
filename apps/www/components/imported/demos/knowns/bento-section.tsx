"use client";

/**
 * Bento section demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BentoSection } from "@/registry/dahomey/knowns/blocks/marketing/bento-section";
import { AgentLoader } from "@/registry/dahomey/knowns/agent-loader/agent-loader";
import { UptimeBar } from "@/registry/dahomey/knowns/uptime-bar/uptime-bar";
import { face } from "./_kit";

const days = Array.from({ length: 30 }, (_, i) => ({ date: new Date(2026, 10, i + 1), status: (i === 11 ? "degraded" : "up") as "up" | "degraded" }));

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <BentoSection
        eyebrow="Atelier"
        title="Un seul bureau pour tout le numéro"
        lead="Rédiger, vérifier et envoyer depuis un mur de petites pièces vivantes."
        tiles={[
          { cols: 2, label: "Agent", children: <div className="grid gap-3"><AgentLoader phase="write" label="Rédaction de l'éditorial" /><AgentLoader phase="search" label="Vérification des sources" /><AgentLoader phase="done" label="Sommaire validé" /></div> },
          { label: "Équipe", children: <div className="flex -space-x-2">{["Koffi", "Aicha", "Nadia", "Yao"].map((s) => <img key={s} src={face(s)} alt="" className="size-10 rounded-full ring-2 ring-card" />)}</div> },
          { label: "Disponibilité", children: <UptimeBar days={days} label="Envoi" /> },
          { cols: 2, label: "Lecteurs", children: (revealed) => <p className="text-4xl font-semibold tabular-nums">{revealed ? "12 480" : "0"}</p> },
        ]}
      />
    </div>
  );
}
