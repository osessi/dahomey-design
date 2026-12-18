"use client";

/**
 * Dock en verre au-dessus des scènes demo, from DavinciUI (https://www.davinciui.com).
 * Copyright (c) 2026 Manthan Sorkhade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Home, LayoutGrid, Mail, Settings, Sparkles } from "lucide-react";
import { GlassSceneDock } from "@/registry/dahomey/davinciui/glass-scene-dock";

// DavinciUI's demo with photos as scenes (its own option) instead of gradients, and French labels.
const scenes = [
  { id: "ganvie", image: "/demo-media/photos/ganvie-lac.webp", alt: "Le lac Nokoué", title: "Ganvié" },
  { id: "kente", image: "/demo-media/photos/kente-motifs.webp", alt: "Des motifs de kenté", title: "Kenté" },
  { id: "ouidah", image: "/demo-media/photos/ouidah-fresque.webp", alt: "Une fresque à Ouidah", title: "Ouidah" },
  { id: "cotonou", image: "/demo-media/photos/cotonou-plage.webp", alt: "La plage de Cotonou", title: "Cotonou" },
  { id: "abomey", image: "/demo-media/photos/abomey-bougainvillier.webp", alt: "Un bougainvillier à Abomey", title: "Abomey" },
];
const items = [
  { id: "home", label: "Accueil", icon: Home },
  { id: "grid", label: "Aperçu", icon: LayoutGrid },
  { id: "focus", label: "À la une", icon: Sparkles },
  { id: "mail", label: "Contact", icon: Mail },
  { id: "settings", label: "Réglages", icon: Settings },
];

export default function Preview() {
  return (
    <div className="h-[450px] w-[720px]">
      <GlassSceneDock scenes={scenes} items={items} mode="card" className="h-full w-full" />
    </div>
  );
}
