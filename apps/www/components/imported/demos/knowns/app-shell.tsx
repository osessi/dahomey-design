"use client";

/**
 * App Shell demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Bot, Home, Inbox, LineChart, Settings } from "lucide-react";
import { AppShell, type SidebarNode } from "@/registry/dahomey/knowns/blocks/app-shell/app-shell";

const nav: SidebarNode[] = [
  { id: "home", label: "Accueil", href: "#", icon: <Home /> },
  { id: "approvals", label: "Accords", href: "#", icon: <Inbox />, count: 2 },
  {
    id: "agents",
    label: "Agents",
    icon: <Bot />,
    children: [
      { id: "a-recherche", label: "Recherche", href: "#" },
      { id: "a-redaction", label: "Rédaction", href: "#" },
    ],
  },
  { id: "evals", label: "Évaluations", href: "#", icon: <LineChart /> },
  { id: "settings", label: "Réglages", href: "#", icon: <Settings /> },
];

export default function Demo() {
  return (
    <div className="h-[640px] w-[1200px] overflow-hidden rounded-xl">
      <AppShell
        layout="fill"
        workspaces={[
          { id: "atl", name: "Atlantique Fret", plan: "Équipe" },
          { id: "perso", name: "Projets perso", plan: "Gratuit" },
        ]}
        workspace="atl"
        onWorkspaceChange={() => {}}
        nav={nav}
        active="a-redaction"
        breadcrumb={[{ label: "Agents", href: "#" }, { label: "Rédaction" }]}
        search={{ onOpen: () => {} }}
      >
        <div className="grid gap-4 p-6">
          <h1 className="text-xl font-semibold tracking-tight">Rédaction</h1>
          <div className="grid grid-cols-3 gap-3">
            {[["Exécutions", "128"], ["Réussite", "96 %"], ["Coût du mois", "41,20 €"]].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-card p-4">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-1 text-2xl font-semibold">{value}</p>
              </div>
            ))}
          </div>
          <div className="h-64 rounded-xl bg-card" />
        </div>
      </AppShell>
    </div>
  );
}
