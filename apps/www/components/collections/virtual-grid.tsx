"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const OVERSCAN = 2;

/**
 * Virtualised grid on the page's own scroll: only the rows near the viewport
 * exist in the DOM. Tiles are `cellWidth` wide at least, `cellHeight` tall.
 */
export function VirtualGrid({
  count,
  cellWidth,
  cellHeight,
  gap = 8,
  label,
  testId,
  renderTile,
}: {
  count: number;
  cellWidth: number;
  cellHeight: number;
  gap?: number;
  label: string;
  testId?: string;
  renderTile: (i: number) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [range, setRange] = useState<[number, number]>([0, 8]);
  // First paint: only the rows in view; the rows around them come once the page is idle.
  const [overscan, setOverscan] = useState(0);
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const handle = idle(() => setOverscan(OVERSCAN));
    return () => cancel(handle);
  }, []);

  const columns = Math.max(1, Math.floor((width + gap) / (cellWidth + gap)));
  const rows = Math.ceil(count / columns);
  const rowHeight = cellHeight + gap;

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(node);
    setWidth(node.getBoundingClientRect().width);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const node = ref.current;
      if (!node) return;
      const top = node.getBoundingClientRect().top;
      const first = Math.max(0, Math.floor(-top / rowHeight) - overscan);
      const last = Math.min(rows, Math.ceil((window.innerHeight - top) / rowHeight) + overscan);
      setRange((r) => (r[0] === first && r[1] === last ? r : [first, Math.max(first, last)]));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [rowHeight, rows, overscan]);

  const shown = [];
  for (let r = range[0]; r < Math.min(range[1], rows); r++) {
    const cells = [];
    for (let i = r * columns; i < Math.min(count, r * columns + columns); i++) cells.push(<div key={i} className="min-w-0">{renderTile(i)}</div>);
    shown.push(
      <div
        key={r}
        className="absolute inset-x-0 grid"
        style={{ top: r * rowHeight, height: cellHeight, gap, gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {cells}
      </div>,
    );
  }

  return (
    <div ref={ref} role="group" aria-label={label} data-testid={testId} className="relative" style={{ height: Math.max(rows * rowHeight - gap, 0) }}>
      {width > 0 && shown}
    </div>
  );
}
