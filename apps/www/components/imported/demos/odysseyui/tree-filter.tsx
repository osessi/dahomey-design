"use client";

/**
 * Filtre arborescent demo, from Odyssey UI (https://odysseyui.com).
 * No licence published by the author; imported with the owner's decision of 7 Dec 2026, author credited: Shr3kx (Odyssey UI), https://github.com/shr3kx/odysseyUI.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TreeFilter, TreeFilterGroup, TreeFilterList, TreeFilterSearch } from "@/registry/dahomey/odysseyui/primitives/tree-filter";

// Odyssey UI's docs demo, with a market's stalls instead of video games.
const treeData = [
  {
    id: "textiles",
    label: "Textiles",
    count: 14,
    children: [
      { id: "wax", label: "Pagne wax", count: 6 },
      { id: "kente", label: "Kenté", count: 5 },
      { id: "bazin", label: "Bazin", count: 3 },
    ],
  },
  {
    id: "artisanat",
    label: "Artisanat",
    count: 11,
    children: [
      { id: "bronze", label: "Bronzes", count: 4 },
      { id: "poterie", label: "Poterie", count: 4 },
      {
        id: "vannerie",
        label: "Vannerie",
        count: 3,
        children: [
          { id: "paniers", label: "Paniers", count: 2 },
          { id: "nattes", label: "Nattes", count: 1 },
        ],
      },
    ],
  },
  {
    id: "epicerie",
    label: "Épicerie",
    count: 8,
    children: [
      { id: "gari", label: "Gari", count: 3 },
      { id: "piment", label: "Piment séché", count: 3 },
      { id: "karite", label: "Beurre de karité", count: 2 },
    ],
  },
  { id: "musique", label: "Instruments", count: 5 },
];

export default function Preview() {
  return (
    <div className="flex w-full items-center justify-center py-6">
      <TreeFilter defaultChecked={["wax", "bronze"]}>
        <TreeFilterSearch placeholder="Rechercher un produit" />
        <TreeFilterGroup label="Rayons">
          <TreeFilterList items={treeData} />
        </TreeFilterGroup>
      </TreeFilter>
    </div>
  );
}
