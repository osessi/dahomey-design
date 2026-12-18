'use client';

/**
 * Morphing Discovery Bar (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Flame as FaFire } from "lucide-react";
import { Heart as MdFavorite } from "lucide-react";
import { MorphingDiscoveryBar, type Category } from "@/registry/dahomey/watermelon/morphing-discovery-bar";

const DISCOVERY_CATEGORIES: Category[] = [
  {
    id: 'popular',
    label: 'Popular',
    icon: <FaFire size={20} className="fill-current" />,
    activeColor: 'var(--destructive)',
    activeTextColor: 'var(--destructive)',
  },
  {
    id: 'favorites',
    label: 'Favorites',
    icon: <MdFavorite size={20} className="fill-current" />,
    activeColor: 'var(--destructive)',
    activeTextColor: 'var(--destructive)',
  },
];

function MorphingDiscoveryBarDemo() {
  return <MorphingDiscoveryBar categories={DISCOVERY_CATEGORIES} />;
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="morphing-discovery-bar">
      <MorphingDiscoveryBarDemo />
    </ScopedLayoutGroup>
  );
}
