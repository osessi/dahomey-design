"use client";

/**
 * Step Pager (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StepPager } from "@/registry/dahomey/watermelon/step-pager";
import { ListMusic as BsMusicNoteList } from "lucide-react";
import { SlidersVertical as HiOutlineAdjustments } from "lucide-react";
import { Heart as MdFavorite } from "lucide-react";
import { ChartScatter as RiBubbleChartFill } from "lucide-react";

const items = [
  { id: 1, label: 'Explore', icon: RiBubbleChartFill },
  { id: 2, label: 'Curate', icon: MdFavorite },
  { id: 3, label: 'Mix', icon: HiOutlineAdjustments },
  { id: 4, label: 'Play', icon: BsMusicNoteList },
];

function StepPagerDemo() {
  return <StepPager steps={items} />;
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="step-pager">
      <StepPagerDemo />
    </ScopedLayoutGroup>
  );
}
