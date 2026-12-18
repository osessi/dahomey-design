"use client";

/**
 * Catalog grid demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CatalogGrid } from "@/registry/dahomey/knowns/blocks/catalog/catalog-grid";
import { Bar, Box, Dot, Pill, Sketch, Text } from "@/registry/dahomey/knowns/blocks/catalog/sketch";

export default function Demo() {
  return (
    <div className="w-[1000px]">
      <CatalogGrid
        categories={["Formulaires", "Fenêtres", "Navigation"]}
        items={[
          { id: "champ", title: "Champ de saisie", category: "Formulaires", count: 4, isNew: true, thumb: <Sketch label="Champ"><Box x={36} y={40} w={88} h={20} r={6} strong /><Text x={44} y={50} w={40} /></Sketch> },
          { id: "case", title: "Case à cocher", category: "Formulaires", count: 3, thumb: <Sketch label="Cases"><Box x={50} y={30} w={12} h={12} r={3} strong /><Text x={68} y={36} w={40} /><Box x={50} y={52} w={12} h={12} r={3} /><Text x={68} y={58} w={32} /></Sketch> },
          { id: "dialogue", title: "Dialogue", category: "Fenêtres", count: 2, thumb: <Sketch label="Dialogue"><Box x={30} y={20} w={100} h={60} r={8} strong /><Text x={40} y={34} w={50} /><Pill x={86} y={62} w={36} h={10} /></Sketch> },
          { id: "onglets", title: "Onglets", category: "Navigation", count: 5, thumb: <Sketch label="Onglets"><Pill x={30} y={30} w={30} h={12} /><Text x={68} y={36} w={24} /><Text x={100} y={36} w={24} /><Bar x={30} y={56} w={100} h={2} /></Sketch> },
          { id: "statut", title: "Pastille d'état", category: "Navigation", count: 1, thumb: <Sketch label="État"><Dot x={60} y={50} r={4} /><Text x={70} y={50} w={36} /></Sketch> },
        ]}
      />
    </div>
  );
}
