"use client";

/**
 * Network Graph, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  NetworkGraph,
  NetworkNode,
} from "../blocks/NetworkGraphBlock";

const demoNodes: NetworkNode[] = [
  // Ring 1 (Inner)
  {
    id: "1",
    ring: 1,
    image: "/demo-media/render-mouse.webp",
    label: "Sarah J.",
  },
  {
    id: "2",
    ring: 1,
    image: "/demo-media/render-orb.webp",
    label: "David B.",
  },
  { id: "3", ring: 1, fallback: "JW", label: "James W." },
  {
    id: "4",
    ring: 1,
    image: "/demo-media/render-hut.webp",
    label: "Lisa M.",
  },

  // Ring 2 (Middle)
  { id: "5", ring: 2, image: "/demo-media/render-magnifier.webp", label: "Emma R." },
  { id: "6", ring: 2, image: "/demo-media/avatars/bot-kinetic.webp", label: "Noah P." },
  { id: "7", ring: 2, fallback: "MK", label: "Mike K." },
  {
    id: "8",
    ring: 2,
    image: "/demo-media/render-calabash.webp",
    label: "Ava T.",
    size: "sm",
  },
  {
    id: "9",
    ring: 2,
    image: "/demo-media/avatars/bot-android.webp",
    label: "Ethan C.",
  },
  {
    id: "10",
    ring: 2,
    image: "/demo-media/avatars/bot-android.webp",
    label: "Olivia S.",
    size: "lg",
  },
  {
    id: "11",
    ring: 2,
    image: "/demo-media/avatars/bot-blob.webp",
    label: "Liam H.",
  },
  { id: "12", ring: 2, fallback: "PL", label: "Priya L.", size: "sm" },

  // Ring 3 (Outer)
  {
    id: "13",
    ring: 3,
    image: "/demo-media/avatars/bot-capsule.webp",
    label: "Chloe D.",
    size: "sm",
  },
  {
    id: "14",
    ring: 3,
    image: "/demo-media/avatars/bot-orb.webp",
    label: "Marcus V.",
    size: "sm",
  },
  {
    id: "15",
    ring: 3,
    image: "/demo-media/avatars/bot-android.webp",
    label: "Zoe N.",
    size: "md",
  },
  { id: "16", ring: 3, fallback: "AJ", label: "Aaron J.", size: "sm" },
  {
    id: "17",
    ring: 3,
    image: "/demo-media/avatars/bot-orb.webp",
    label: "Nina F.",
    size: "sm",
  },
  {
    id: "18",
    ring: 3,
    image: "/demo-media/avatars/bot-blob.webp",
    label: "Owen G.",
    size: "sm",
  },
  { id: "19", ring: 3, fallback: "TR", label: "Tara R.", size: "sm" },
  {
    id: "20",
    ring: 3,
    image: "/demo-media/avatars/bot-capsule.webp",
    label: "Felix Q.",
    size: "sm",
  },
];

export default function NetworkGraphDemo({
  triggerKey = 0,
  ringCount = 3,
  baseRadius = 18,
  ringGap = 16,
  animateOrbit = true,
  orbitSpeed = 1,
  showCenter = true,
  nodeSet = "full",
}: {
  triggerKey?: number;
  ringCount?: number;
  baseRadius?: number;
  ringGap?: number;
  animateOrbit?: boolean;
  orbitSpeed?: number;
  /** Hides the center avatar so the rings orbit an empty hub. */
  showCenter?: boolean;
  /** "compact" drops the outer ring's nodes for two-ring layouts. */
  nodeSet?: "full" | "compact";
}) {
  const nodes =
    nodeSet === "compact" ? demoNodes.filter((n) => n.ring < 3) : demoNodes;

  return (
    // No `overflow-hidden` here: the outer ring sits on the container edge, so a
    // hovered node at the bottom of its orbit would have its tooltip sliced off.
    // The grid layer carries its own radius instead, which is all the clip was for.
    <div className="w-full relative rounded-xl bg-background overflow-hidden">
      <div className="absolute inset-0 rounded-xl bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      <div className="p-4 sm:p-8 md:p-12 flex items-center justify-center">
        <NetworkGraph
          // `ringCount` and `orbitSpeed` are deliberately NOT in the key: both
          // are slider-driven, and remounting on every step would restart the
          // entrance animation mid-drag. A newly revealed ring mounts on its
          // own and animates in anyway, and the orbit loop picks up the new
          // speed in place, so nothing is lost.
          key={`${triggerKey}-${nodeSet}-${animateOrbit}-${showCenter}`}
          nodes={nodes}
          ringCount={ringCount}
          baseRadius={baseRadius}
          ringGap={ringGap}
          animateOrbit={animateOrbit}
          orbitSpeed={orbitSpeed}
          centerNode={
            showCenter
              ? {
                  image: "/demo-media/avatars/bot-android.webp",
                  label: "You",
                }
              : undefined
          }
        />
      </div>
    </div>
  );
}
