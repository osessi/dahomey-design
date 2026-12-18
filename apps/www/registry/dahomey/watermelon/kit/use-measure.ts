"use client";

/**
 * useMeasure (Dahomey, on ResizeObserver), from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useCallback, useEffect, useState } from "react";

export type RectReadOnly = { x: number; y: number; width: number; height: number; top: number; right: number; bottom: number; left: number };
const EMPTY: RectReadOnly = { x: 0, y: 0, width: 0, height: 0, top: 0, right: 0, bottom: 0, left: 0 };

/** The element's box, kept current as it resizes. Call as `const [ref, bounds] = useMeasure()`. */
export default function useMeasure(_options?: { debounce?: number | { scroll: number; resize: number }; scroll?: boolean; polyfill?: unknown; offsetSize?: boolean }): [(element: Element | null) => void, RectReadOnly] {
  const [element, setElement] = useState<Element | null>(null);
  const [bounds, setBounds] = useState<RectReadOnly>(EMPTY);
  const ref = useCallback((node: Element | null) => setElement(node), []);
  useEffect(() => {
    if (!element) return;
    const read = () => {
      const r = element.getBoundingClientRect();
      setBounds({ x: r.x, y: r.y, width: r.width, height: r.height, top: r.top, right: r.right, bottom: r.bottom, left: r.left });
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return [ref, bounds];
}
