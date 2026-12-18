"use client";

/**
 * Sidebar demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BarChart3, Folder, HelpCircle, Inbox, Play, Star } from "lucide-react";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarInset, SidebarItem, SidebarNav, SidebarProvider, SidebarSearch, SidebarTrigger, type SidebarNode } from "@/registry/dahomey/knowns/blocks/sidebar/sidebar";

const nav: SidebarNode[] = [
  { id: "inbox", label: "Boîte de réception", href: "#", icon: <Inbox />, count: 4 },
  { id: "runs", label: "Exécutions", href: "#", icon: <Play /> },
  {
    id: "projects",
    label: "Projets",
    icon: <Folder />,
    children: [
      { id: "p-prix", label: "Étude des prix", href: "#" },
      { id: "p-support", label: "Tri du support", href: "#", count: 12 },
    ],
  },
  { id: "evals", label: "Évaluations", href: "#", icon: <BarChart3 /> },
];

export default function Demo() {
  return (
    <div className="h-[560px] w-[960px] overflow-hidden rounded-xl bg-background">
      <SidebarProvider>
        <Sidebar label="Atlantique Fret">
          <SidebarHeader>
            <SidebarSearch onOpen={() => {}} />
          </SidebarHeader>
          <SidebarContent>
            <SidebarNav items={nav} active="p-support" />
            <SidebarGroup label="Favoris" collapsible>
              <SidebarItem label="Agent du rapport hebdo" href="#" icon={<Star />} />
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarItem label="Aide et documentation" href="#" icon={<HelpCircle />} />
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <header className="flex h-12 items-center gap-2 px-3">
            <SidebarTrigger />
            <span className="text-sm text-muted-foreground">Projets / Tri du support</span>
          </header>
          <div className="mx-3 h-[440px] rounded-xl bg-card" />
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
