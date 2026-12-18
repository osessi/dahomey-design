"use client";

/**
 * Bar List demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BarList } from "@/registry/dahomey/uibrik/bar-list/bar-list";

const groups = [
  {
    value: "pages",
    label: "Pages",
    items: [
      { label: "/", value: 8420 },
      { label: "/pricing", value: 3910 },
      { label: "/docs/install", value: 2675 },
      { label: "/blog/launch-week", value: 1840 },
      { label: "/docs/theming", value: 1215 },
      { label: "/changelog", value: 960 },
      { label: "/components/button", value: 712 },
      { label: "/about", value: 405 },
      { label: "/careers", value: 268 },
    ],
  },
  {
    value: "referrers",
    label: "Referrers",
    items: [
      { label: "Search", value: 7630 },
      { label: "Direct", value: 4120 },
      { label: "lagune.example", value: 3285 },
      { label: "x.com", value: 1950 },
      { label: "news.ycombinator.com", value: 1410 },
      { label: "reddit.com", value: 782 },
      { label: "linkedin.com", value: 516 },
      { label: "DuckDuckGo", value: 304 },
    ],
  },
  // …1 more
];

export default function Preview() {
  return (
    <>
    <BarList
      title="Top sources"
      limit={6}
      showShare={false}
      accent=""
      groups={groups}
      unit="visitors"
      onSelect={(item) => {}}
    />
    </>
  );
}
