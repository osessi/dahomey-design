"use client";

/**
 * Calendrier du mois demo, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GraphCalendar } from "@/registry/dahomey/mdxcn/graph-calendar/graph-calendar";

export default function Demo() {
  return (
    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>
      <GraphCalendar month={3} year={2026}>
        <ul>
          <li>4: figer les jetons</li>
          <li>12: registre référencé</li>
          <li>
            <strong>18: mise en ligne de la doc</strong>
          </li>
          <li>27: bilan à rendre</li>
        </ul>
      </GraphCalendar>
    </div>
  );
}
