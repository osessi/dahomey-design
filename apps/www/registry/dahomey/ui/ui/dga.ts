"use client";

/*
 * Shared helpers of the Dahomey signature pieces (chamfered frames, typed eyebrows,
 * odometers, scrambled text). chamfer(), typeFrame(), scramble() and formatCount() come
 * from the ticket stub footer published on 21st.dev by @kedhareswer under the MIT licence:
 *
 *   MIT License. Copyright (c) kedhareswer (21st.dev, « ticket-stub-footer »)
 *   Permission is hereby granted, free of charge, to any person obtaining a copy of this
 *   software and associated documentation files (the "Software"), to deal in the Software
 *   without restriction, including without limitation the rights to use, copy, modify,
 *   merge, publish, distribute, sublicense, and/or sell copies of the Software, and to
 *   permit persons to whom the Software is furnished to do so, subject to the following
 *   conditions: The above copyright notice and this permission notice shall be included
 *   in all copies or substantial portions of the Software.
 *   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.
 */

import { useEffect, useState } from "react";

/** A clip-path polygon that cuts each corner by the given number of pixels (top-left, top-right, bottom-right, bottom-left). */
export function chamfer(tl: number, tr: number, br: number, bl: number): string {
  return `polygon(${[
    `${tl}px 0`,
    `calc(100% - ${tr}px) 0`,
    `100% ${tr}px`,
    `100% calc(100% - ${br}px)`,
    `calc(100% - ${br}px) 100%`,
    `${bl}px 100%`,
    `0 calc(100% - ${bl}px)`,
    `0 ${tl}px`,
  ].join(", ")})`;
}

/** Thousands separators: 12745012 → "12 745 012" with the default narrow no-break space. */
export function formatCount(n: number, sep = " "): string {
  const v = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

export type TypeTiming = { type: number; hold: number; erase: number; gap: number };

/** Milliseconds per typed character, pause on the full phrase, per erased character, blank gap. */
export const TYPE: TypeTiming = { type: 55, hold: 2600, erase: 22, gap: 420 };

/** The text a typewriter loop over `phrases` shows `ms` milliseconds after it started. */
export function typeFrame(
  phrases: readonly string[],
  ms: number,
  k: TypeTiming = TYPE,
): { index: number; text: string; phase: "type" | "hold" | "erase" | "gap" } {
  const list = phrases.filter((p) => p.length > 0);
  if (!list.length) return { index: 0, text: "", phase: "gap" };
  const spans = list.map((p) => p.length * k.type + k.hold + p.length * k.erase + k.gap);
  const total = spans.reduce((a, b) => a + b, 0);
  let t = Number.isFinite(ms) && total > 0 ? ((ms % total) + total) % total : 0;
  let i = 0;
  while (i < list.length - 1 && t >= spans[i]) t -= spans[i++];
  const p = list[i];
  const typing = p.length * k.type;
  if (t < typing) return { index: i, text: p.slice(0, Math.floor(t / k.type) + 1), phase: "type" };
  t -= typing;
  if (t < k.hold) return { index: i, text: p, phase: "hold" };
  t -= k.hold;
  const erasing = p.length * k.erase;
  if (t < erasing) return { index: i, text: p.slice(0, p.length - Math.floor(t / k.erase)), phase: "erase" };
  return { index: i, text: "", phase: "gap" };
}

const hash = (n: number): number => {
  let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
};

const NOISE = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=/<>";

/** `text` decoding from left to right: at progress `p` (0–1) the rest is noise that changes with `tick`. */
export function scramble(text: string, p: number, tick: number): string {
  if (!(p < 1)) return text;
  const n = text.length;
  let out = "";
  for (let i = 0; i < n; i++) {
    const ch = text[i];
    if (/\s/.test(ch) || p * 1.3 - 0.3 > i / n) out += ch;
    else out += NOISE[Math.floor(hash(i * 131 + tick * 7919) * NOISE.length)];
  }
  return out;
}

/** Whether the visitor asked for less motion; follows the setting live. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

