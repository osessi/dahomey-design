"use client";

import { memo, useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import type { IconData, IconStyle } from "@/lib/icon-engine";
import { iconData, loadChunk } from "@/lib/icons/data";
import { iconLabel, type IconIndex } from "@/lib/icons/types";
import { cn } from "@/lib/utils";
import { Icon } from "@/registry/dahomey/ui/icon";

const GAP = 6;
const OVERSCAN = 2;

/** Tile height for an icon size: room around the icon, never cramped. */
export const tileSize = (size: number) => Math.min(112, Math.max(72, size + 44));

/**
 * Virtualised grid of icons on the page's own scroll: only the rows near the
 * viewport exist in the DOM, and their drawings load chunk by chunk.
 */
export function IconGrid({
  index,
  items,
  style,
  selected,
  onSelect,
}: {
  index: IconIndex;
  items: number[];
  style: IconStyle;
  selected: number | null;
  onSelect: (i: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [range, setRange] = useState<[number, number]>([0, 12]);
  const [, bump] = useReducer((x: number) => x + 1, 0);
  // First paint: only the rows in view; the rows around them come once the page is idle.
  const [overscan, setOverscan] = useState(0);
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const handle = idle(() => setOverscan(OVERSCAN));
    return () => cancel(handle);
  }, []);

  const cell = tileSize(style.size);
  const columns = Math.max(1, Math.floor((width + GAP) / (cell + GAP)));
  const rows = Math.ceil(items.length / columns);
  const rowHeight = cell + GAP;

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

  // Load the chunks of the rows in view.
  const start = range[0] * columns;
  const end = Math.min(items.length, range[1] * columns);
  useEffect(() => {
    const needed = new Set<number>();
    for (let k = start; k < end; k++) if (!iconData(index, items[k])) needed.add(index.chunk[items[k]]);
    let live = true;
    for (const chunk of needed) loadChunk(chunk, index.v).then(() => live && bump(), () => undefined);
    return () => {
      live = false;
    };
  }, [index, items, start, end]);

  const rowsInView = [];
  for (let r = range[0]; r < Math.min(range[1], rows); r++) {
    rowsInView.push(
      <div
        key={r}
        className="absolute inset-x-0 grid"
        style={{ top: r * rowHeight, height: cell, gap: GAP, gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {items.slice(r * columns, r * columns + columns).map((i) => (
          <Tile key={i} index={index} i={i} data={iconData(index, i)} style={style} cell={cell} active={i === selected} onSelect={onSelect} />
        ))}
      </div>,
    );
  }

  return (
    <div
      ref={ref}
      role="group"
      aria-label={`${items.length} icônes`}
      data-testid="icon-grid"
      className="relative"
      style={{ height: Math.max(rows * rowHeight - GAP, 0) }}
    >
      {width > 0 && rowsInView}
    </div>
  );
}

const Tile = memo(function Tile({
  index,
  i,
  data,
  style,
  cell,
  active,
  onSelect,
}: {
  index: IconIndex;
  i: number;
  data: IconData | undefined;
  style: IconStyle;
  cell: number;
  active: boolean;
  onSelect: (i: number) => void;
}) {
  const set = index.sets[index.set[i]];
  const label = `${iconLabel(index.list[i])}, ${set.name}`;
  const size = Math.min(style.size, cell - 28);
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={`${index.list[i]} · ${set.name}`}
      data-icon={index.ids[i]}
      onClick={() => onSelect(i)}
      className={cn(
        "group relative flex items-center justify-center rounded-lg text-foreground transition-colors duration-150",
        "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary",
        active ? "dahomey-silver bg-surface-2" : "bg-surface-1 hover:bg-surface-2",
      )}
    >
      {data ? (
        <Icon icon={data} {...style} size={size} />
      ) : (
        <span aria-hidden className="rounded-md bg-surface-2" style={{ width: size * 0.7, height: size * 0.7 }} />
      )}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-1 bottom-1 truncate text-center text-[10px] text-[var(--faint)] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        {index.list[i]}
      </span>
    </button>
  );
});
