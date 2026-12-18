"use client";

/**
 * Float layer demo, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { FloatLayer } from "@/registry/dahomey/cojeev/ui/float-layer";
import { Card, CardContent, CardTitle } from "@/registry/dahomey/cojeev/ui/card";
import { Shape } from "@/registry/dahomey/cojeev/ui/shape";
import { Meta, Body } from "@/registry/dahomey/cojeev/ui/typography";
import type { ExampleProps } from "./types";

const heroConcepts: Record<string, { label: string; cue: string }> = {
  organic: {
    label: "Make something yours",
    cue: "The original living contour and coiling arrow.",
  },
  capsule: {
    label: "Take the next step",
    cue: "The same drawing arrow, inside a regular resting rim.",
  },
  "split-arrow": {
    label: "Start something",
    cue: "The arrow has its own sliding tab.",
  },
  "paper-fold": {
    label: "Open a new chapter",
    cue: "A folded corner lifts from the paper.",
  },
  "pressed-key": {
    label: "Make it happen",
    cue: "A raised key settles under your pointer.",
  },
  ribbon: {
    label: "Follow your curiosity",
    cue: "A directional ribbon pulls its trailing stripes.",
  },
  ticket: {
    label: "Keep my place",
    cue: "A perforated admission ticket with a moving stub.",
  },
  seal: { label: "Made for you", cue: "An organic seal turns its inner rim." },
  "ink-sweep": {
    label: "Leave your mark",
    cue: "A stroke of ink grows behind the words.",
  },
  orbit: {
    label: "Explore an idea",
    cue: "A small satellite follows the arrow's orbit.",
  },
  "sliding-window": {
    label: "A fresh perspective",
    cue: "The words roll through a clipped window.",
  },
  "stacked-paper": {
    label: "Start a collection",
    cue: "Two offset sheets fan beneath the top page.",
  },
  spotlight: {
    label: "Find your focus",
    cue: "A quiet pool of light follows the pointer.",
  },
};

export function FloatLayerExample({ variant }: ExampleProps) {
  return (
    <div
      style={{
        minHeight: 310,
        display: "grid",
        placeItems: "center",
        padding: 40,
      }}
    >
      <FloatLayer depth={80} drift={variant === "scroll-only" ? 0 : 9}>
        <Card variant="pink" style={{ width: "min(100%, 260px)" }}>
          <CardContent>
            <Shape
              name="clover-soft"
              style={
                {
                  color: "var(--v-on-accent)",
                  "--c": "var(--v-on-accent)",
                  width: 56,
                  height: 56,
                } as React.CSSProperties
              }
            />
            <CardTitle>A different plane.</CardTitle>
            <Body>
              Scroll to feel the depth. The card keeps its own hover response.
            </Body>
          </CardContent>
        </Card>
      </FloatLayer>
    </div>
  );
}

export default FloatLayerExample;
