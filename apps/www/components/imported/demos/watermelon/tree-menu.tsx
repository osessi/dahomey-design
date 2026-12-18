'use client';

/**
 * Tree-menu (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import TreeMenu from "@/registry/dahomey/watermelon/tree-menu";
const menu = [
  {
    id: 'foundation',
    label: 'Foundation',
    children: [
      {
        id: 'design-principles',
        label: 'Design Principles',
        children: [
          { id: 'clarity', label: 'Clarity' },
          { id: 'efficiency', label: 'Efficiency' },
          { id: 'consistency', label: 'Consistency' },
          { id: 'beauty', label: 'Beauty' },
        ],
      },
      {
        id: 'colors',
        label: 'Colors',
        children: [
          {
            id: 'neutrals',
            label: 'Neutrals',
            children: [
              { id: 'neutral-50', label: 'Slate 50' },
              { id: 'neutral-500', label: 'Slate 500' },
              { id: 'neutral-900', label: 'Slate 900' },
            ],
          },
          { id: 'brand-colors', label: 'Brand Colors' },
          { id: 'functional-colors', label: 'Functional Colors' },
        ],
      },
      {
        id: 'typography',
        label: 'Typography',
        children: [
          { id: 'font-family', label: 'Font Family' },
          { id: 'font-size', label: 'Font Size' },
          { id: 'font-weight', label: 'Font Weight' },
        ],
      },
      {
        id: 'icons',
        label: 'Icons',
        children: [
          { id: 'icon-family', label: 'Icon Family' },
          { id: 'icon-size', label: 'Icon Size' },
          { id: 'icon-weight', label: 'Icon Weight' },
        ],
      },
    ],
  },
  {
    id: 'components',
    label: 'Components',
    children: [
      {
        id: 'buttons',
        label: 'Buttons',
        children: [
          { id: 'primary-button', label: 'Primary Button' },
          { id: 'secondary-button', label: 'Secondary Button' },
        ],
      },
      {
        id: 'cards',
        label: 'Cards',
        children: [
          { id: 'profile-card', label: 'Profile Card' },
          { id: 'product-card', label: 'Product Card' },
        ],
      },
    ],
  },
  {
    id: 'gestures',
    label: 'Gestures',
    children: [
      { id: 'tap', label: 'Tap' },
      {
        id: 'swipe',
        label: 'Swipe',
        children: [
          { id: 'swipe-left', label: 'Swipe Left' },
          { id: 'swipe-right', label: 'Swipe Right' },
        ],
      },
    ],
  },
];

function TreeMenuDemo() {
  return <TreeMenu menuData={menu} />;
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="tree-menu">
      <TreeMenuDemo />
    </ScopedLayoutGroup>
  );
}
