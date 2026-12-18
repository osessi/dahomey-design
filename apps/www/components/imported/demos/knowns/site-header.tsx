"use client";

/**
 * Site header demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Bot, FileText, LineChart } from "lucide-react";
import { SiteHeader, type NavEntry } from "@/registry/dahomey/knowns/blocks/site/site-header";

const nav: NavEntry[] = [
  {
    kind: "mega",
    label: "Produit",
    groups: [
      {
        title: "Construire",
        items: [
          { label: "Agents", href: "#", description: "Planifier, exécuter, relire.", icon: <Bot />, badge: "Nouveau" },
          { label: "Traces", href: "#", description: "Chaque appel sur un même axe.", icon: <LineChart /> },
          { label: "Documents", href: "#", description: "Des notes que l'équipe relit.", icon: <FileText /> },
        ],
      },
    ],
  },
  { kind: "dropdown", label: "Ressources", items: [{ label: "Documentation", href: "#" }, { label: "Blog", href: "#" }] },
  { label: "Tarifs", href: "#" },
];

export default function Demo() {
  return (
    <div className="h-[120px] w-[1200px] overflow-hidden rounded-xl bg-background">
      <SiteHeader brand={<span className="font-semibold tracking-tight">Dahomey</span>} nav={nav} currentHref="#" search={{ onOpen: () => {} }} signIn={{ href: "#", label: "Connexion" }} cta={{ label: "Commencer", href: "#" }} />
    </div>
  );
}
