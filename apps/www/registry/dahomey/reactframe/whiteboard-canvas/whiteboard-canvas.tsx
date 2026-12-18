"use client";

/**
 * Whiteboard Canvas, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import {
  MousePointer2,
  Pencil,
  Square,
  Circle,
  Eraser,
  Undo2,
  Redo2,
  Download,
  Trash2,
  ArrowUpRight,
  Layers,
} from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface WhiteboardShape {
  id: string;
  type: "pen" | "rectangle" | "ellipse";
  color: string;
  label?: string;
  points: { x: number; y: number }[];
}
export interface WhiteboardCanvasProps {
  title?: string;
  theme?: "dark" | "light";
  initialShapes?: WhiteboardShape[];
  onShapesChange?: (shapes: WhiteboardShape[]) => void;
  className?: string;
}
type Tool = "select" | "pen" | "rectangle" | "ellipse" | "eraser";
const tools = [
  { id: "select", name: "Select", icon: MousePointer2 },
  { id: "pen", name: "Pen", icon: Pencil },
  { id: "rectangle", name: "Rectangle", icon: Square },
  { id: "ellipse", name: "Ellipse", icon: Circle },
  { id: "eraser", name: "Eraser", icon: Eraser },
] as const;
const seed: WhiteboardShape[] = [
  {
    id: "a",
    label: "Capture insights",
    type: "rectangle",
    color: "var(--muted-foreground)",
    points: [
      { x: 80, y: 160 },
      { x: 290, y: 280 },
    ],
  },
  {
    id: "b",
    label: "Explore directions",
    type: "rectangle",
    color: "var(--brand-2)",
    points: [
      { x: 375, y: 160 },
      { x: 585, y: 280 },
    ],
  },
  {
    id: "c",
    label: "Define the next step",
    type: "rectangle",
    color: "var(--brand-3)",
    points: [
      { x: 670, y: 160 },
      { x: 880, y: 280 },
    ],
  },
  {
    id: "d",
    type: "pen",
    color: "var(--muted-foreground)",
    points: [
      { x: 305, y: 220 },
      { x: 358, y: 220 },
      { x: 352, y: 214 },
      { x: 358, y: 220 },
      { x: 352, y: 226 },
    ],
  },
  {
    id: "e",
    type: "pen",
    color: "var(--muted-foreground)",
    points: [
      { x: 600, y: 220 },
      { x: 653, y: 220 },
      { x: 647, y: 214 },
      { x: 653, y: 220 },
      { x: 647, y: 226 },
    ],
  },
];
function geometry(shape: WhiteboardShape) {
  const a = shape.points[0],
    b = shape.points[shape.points.length - 1];
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    width: Math.abs(b.x - a.x),
    height: Math.abs(b.y - a.y),
  };
}
function Shape({ shape }: { shape: WhiteboardShape }) {
  if (shape.type === "pen")
    return (
      <path
        d={shape.points
          .map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`)
          .join(" ")}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  const box = geometry(shape);
  return shape.type === "rectangle" ? (
    <rect {...box} rx={8} fill={`color-mix(in srgb, ${shape.color} 5.1%, transparent)`} />
  ) : (
    <ellipse
      cx={box.x + box.width / 2}
      cy={box.y + box.height / 2}
      rx={box.width / 2}
      ry={box.height / 2}
      fill={`color-mix(in srgb, ${shape.color} 5.1%, transparent)`}
    />
  );
}
export function WhiteboardCanvas({
  title = "Discovery canvas",
  theme: themeProp,
  initialShapes = seed,
  onShapesChange,
  className,
}: WhiteboardCanvasProps) {
  const theme = useMode(themeProp);
  const [shapes, setShapes] = React.useState<WhiteboardShape[]>(() =>
    structuredClone(initialShapes),
  );
  const [tool, setTool] = React.useState<Tool>("select");
  const [color, setColor] = React.useState("var(--brand-2)");
  const [selected, setSelected] = React.useState<string | null>(null);
  const [past, setPast] = React.useState<WhiteboardShape[][]>([]);
  const [future, setFuture] = React.useState<WhiteboardShape[][]>([]);
  const [message, setMessage] = React.useState("");
  const svg = React.useRef<SVGSVGElement>(null);
  const patternId = React.useId().replace(/:/g, "");
  const current = React.useRef(shapes);
  const gesture = React.useRef<{
    id: string;
    start: { x: number; y: number };
    before: WhiteboardShape[];
  } | null>(null);
  const dark = theme === "dark";
  const update = (next: WhiteboardShape[]) => {
    current.current = next;
    setShapes(next);
    onShapesChange?.(next);
  };
  const record = (before: WhiteboardShape[]) => {
    setPast((history) => [...history.slice(-49), before]);
    setFuture([]);
  };
  const finish = (cancel = false) => {
    const g = gesture.current;
    if (!g) return;
    gesture.current = null;
    if (cancel) update(g.before);
    else if (JSON.stringify(g.before) !== JSON.stringify(current.current))
      record(g.before);
  };
  const point = (event: React.PointerEvent<SVGSVGElement>) => {
    const p = svg.current!.createSVGPoint();
    p.x = event.clientX;
    p.y = event.clientY;
    const transformed = p.matrixTransform(
      svg.current!.getScreenCTM()!.inverse(),
    );
    return {
      x: Math.max(0, Math.min(960, transformed.x)),
      y: Math.max(0, Math.min(480, transformed.y)),
    };
  };
  const undo = () => {
    if (!past.length) return;
    finish();
    const snapshot = current.current;
    setFuture((history) => [...history, snapshot]);
    update(past[past.length - 1]);
    setPast(past.slice(0, -1));
    setSelected(null);
  };
  const redo = () => {
    if (!future.length) return;
    const snapshot = current.current;
    setPast((history) => [...history, snapshot]);
    update(future[future.length - 1]);
    setFuture(future.slice(0, -1));
    setSelected(null);
  };
  const remove = () => {
    if (!selected) return;
    record(current.current);
    update(current.current.filter((shape) => shape.id !== selected));
    setSelected(null);
  };
  const exportSvg = () => {
    const copy = svg.current!.cloneNode(true) as SVGSVGElement;
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", "960");
    copy.setAttribute("height", "480");
    copy.removeAttribute("class");
    copy.removeAttribute("tabindex");
    copy.style.background = dark ? "var(--surface-1)" : "var(--background)";
    copy
      .querySelectorAll('[data-selection="true"]')
      .forEach((node) => node.remove());
    const url = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(copy)], {
        type: "image/svg+xml",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "whiteboard.svg";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("Board exported as SVG.");
  };
  const active = shapes.find((shape) => shape.id === selected);
  const bounds = active
    ? {
        x: Math.min(...active.points.map((p) => p.x)),
        y: Math.min(...active.points.map((p) => p.y)),
        width:
          Math.max(...active.points.map((p) => p.x)) -
          Math.min(...active.points.map((p) => p.x)),
        height:
          Math.max(...active.points.map((p) => p.y)) -
          Math.min(...active.points.map((p) => p.y)),
      }
    : null;
  return (
    <section
      aria-label="Whiteboard canvas"
      className={twMerge(
        clsx(
          "w-full overflow-hidden rounded-xl border font-sans antialiased",
          className,
        ),
      )}
      style={{
        background: dark ? "var(--surface-1)" : "var(--background)",
        color: dark ? "var(--foreground)" : "var(--foreground)",
        borderColor: dark ? "color-mix(in srgb, var(--foreground) 7.1%, transparent)" : "color-mix(in srgb, var(--foreground) 8.6%, transparent)",
      }}
    >
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-current/10 px-6 py-3">
        <div className="flex items-center gap-3">
          <span className="flex size-7 items-center justify-center rounded-md border border-current/10">
            <Layers size={15} className="opacity-60" />
          </span>
          <div>
            <h2 className="text-sm font-medium tracking-tight">{title}</h2>
            <p className="mt-0.5 text-[10px] opacity-40">
              Workspace / Product discovery
            </p>
          </div>
        </div>
        <button
          onClick={exportSvg}
          className="flex items-center gap-2 rounded-md border border-current/10 px-3 py-1.5 text-[11px] hover:bg-current/5"
        >
          <Download size={12} /> Export SVG
        </button>
      </header>
      <div className="flex flex-wrap items-end justify-between gap-4 px-7 pb-6 pt-7">
        <div>
          <p className="mb-2 text-[10px] tracking-[0.12em] opacity-35">
            PROJECT / CANVAS
          </p>
          <h3 className="text-[23px] font-medium tracking-[-0.035em]">
            From a thought to a direction.
          </h3>
          <p className="mt-2 text-xs opacity-45">
            Connect the pieces. Find the next thing worth building.
          </p>
        </div>
        <span className="rounded-full border border-current/10 px-2.5 py-1 text-[10px] opacity-50">
          Exploration
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-current/[0.07] px-6 py-2.5">
        <div
          role="group"
          aria-label="Drawing tools"
          className="flex gap-1 rounded-lg border border-current/[0.07] p-1"
        >
          {tools.map(({ id, name, icon: Icon }) => (
            <button
              key={id}
              aria-label={name}
              title={name}
              aria-pressed={tool === id}
              onClick={() => {
                finish();
                setTool(id);
              }}
              className="rounded-md p-2 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                background:
                  tool === id ? (dark ? "var(--brand-2)" : "var(--surface-2)") : undefined,
                color: tool === id ? (dark ? "var(--brand-2)" : "var(--brand-2)") : undefined,
              }}
            >
              <Icon size={16} />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <div role="group" aria-label="Stroke color" className="flex gap-2">
            {["var(--brand-2)", "var(--brand-3)", "var(--primary)", "var(--destructive)"].map((value) => (
              <button
                key={value}
                aria-label={`Color ${value}`}
                aria-pressed={color === value}
                onClick={() => {
                  setColor(value);
                  if (selected) {
                    record(current.current);
                    update(
                      current.current.map((shape) =>
                        shape.id === selected
                          ? { ...shape, color: value }
                          : shape,
                      ),
                    );
                  }
                }}
                className="size-4 rounded-full outline-offset-2 focus-visible:outline-2"
                style={{
                  background: value,
                  outline: color === value ? `1px solid ${value}` : undefined,
                }}
              />
            ))}
          </div>
          <div className="h-5 border-l border-current/15" />
          <button
            aria-label="Undo"
            disabled={!past.length}
            onClick={undo}
            className="rounded p-1.5 disabled:opacity-20"
          >
            <Undo2 size={15} />
          </button>
          <button
            aria-label="Redo"
            disabled={!future.length}
            onClick={redo}
            className="rounded p-1.5 disabled:opacity-20"
          >
            <Redo2 size={15} />
          </button>
          <button
            aria-label="Delete selected shape"
            disabled={!selected}
            onClick={remove}
            className="rounded p-1.5 disabled:opacity-20"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <svg
        ref={svg}
        viewBox="0 0 960 480"
        role="img"
        aria-label="Interactive drawing surface. Choose a tool to draw; select shapes to move them. Use the shape list below for keyboard selection."
        tabIndex={0}
        className="block aspect-[2/1] min-h-[260px] w-full touch-none outline-offset-[-3px] focus-visible:outline-2"
        style={{
          cursor: tool === "select" ? "default" : "crosshair",
          background: dark
            ? "var(--surface-1)"
            : "var(--background)",
        }}
        onKeyDown={(event) => {
          if (
            (event.metaKey || event.ctrlKey) &&
            event.key.toLowerCase() === "z"
          ) {
            event.preventDefault();
            if (event.shiftKey) redo();
            else undo();
          }
          if (event.key === "Escape") {
            finish(true);
            setSelected(null);
          }
          if (event.key === "Delete" || event.key === "Backspace") {
            event.preventDefault();
            remove();
          }
          const delta: Record<string, number[]> = {
            ArrowLeft: [-5, 0],
            ArrowRight: [5, 0],
            ArrowUp: [0, -5],
            ArrowDown: [0, 5],
          };
          if (selected && delta[event.key]) {
            event.preventDefault();
            record(current.current);
            const [x, y] = delta[event.key];
            update(
              current.current.map((shape) =>
                shape.id === selected
                  ? {
                      ...shape,
                      points: shape.points.map((p) => ({
                        x: p.x + x,
                        y: p.y + y,
                      })),
                    }
                  : shape,
              ),
            );
          }
        }}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.preventDefault();
          event.currentTarget.focus();
          event.currentTarget.setPointerCapture(event.pointerId);
          const start = point(event);
          const target = (event.target as Element)
            .closest("[data-shape-id]")
            ?.getAttribute("data-shape-id");
          if (tool === "eraser") {
            if (target) {
              record(current.current);
              update(current.current.filter((shape) => shape.id !== target));
              setSelected(null);
            }
            return;
          }
          if (tool === "select") {
            setSelected(target ?? null);
            if (target)
              gesture.current = { id: target, start, before: current.current };
            return;
          }
          const id = crypto.randomUUID();
          gesture.current = { id, start, before: current.current };
          update([
            ...current.current,
            {
              id,
              type: tool,
              color,
              points: [start, { x: start.x + 0.1, y: start.y + 0.1 }],
            },
          ]);
          setSelected(null);
        }}
        onPointerMove={(event) => {
          const g = gesture.current;
          if (!g) return;
          const p = point(event);
          if (tool === "select") {
            const original = g.before.find((shape) => shape.id === g.id)!;
            update(
              current.current.map((shape) =>
                shape.id === g.id
                  ? {
                      ...shape,
                      points: original.points.map((a) => ({
                        x: a.x + p.x - g.start.x,
                        y: a.y + p.y - g.start.y,
                      })),
                    }
                  : shape,
              ),
            );
          } else
            update(
              current.current.map((shape) =>
                shape.id === g.id
                  ? {
                      ...shape,
                      points:
                        tool === "pen" ? [...shape.points, p] : [g.start, p],
                    }
                  : shape,
              ),
            );
        }}
        onPointerUp={() => finish()}
        onPointerCancel={() => finish(true)}
      >
        <defs>
          <pattern
            id={patternId}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <circle
              cx="1"
              cy="1"
              r="0.65"
              fill={dark ? "color-mix(in srgb, var(--foreground) 5.5%, transparent)" : "color-mix(in srgb, var(--foreground) 8.6%, transparent)"}
            />
          </pattern>
        </defs>
        <rect
          width="960"
          height="480"
          fill={`url(#${patternId})`}
          pointerEvents="none"
        />
        {shapes.map((shape) => (
          <g
            key={shape.id}
            data-shape-id={shape.id}
            stroke={dark ? shape.color : `color-mix(in srgb, ${shape.color} 65%, var(--foreground))`}
            strokeWidth={shape.type === "pen" ? 1.5 : 1}
            style={{ pointerEvents: "visiblePainted" }}
          >
            <Shape shape={shape} />
            {shape.label && (
              <text
                x={geometry(shape).x + geometry(shape).width / 2}
                y={geometry(shape).y + geometry(shape).height / 2 + 5}
                textAnchor="middle"
                fill={dark ? shape.color : `color-mix(in srgb, ${shape.color} 65%, var(--foreground))`}
                stroke="none"
                fontSize="13"
                fontFamily="sans-serif"
                pointerEvents="none"
              >
                {shape.label}
              </text>
            )}
          </g>
        ))}
        {bounds && (
          <rect
            data-selection="true"
            x={bounds.x - 7}
            y={bounds.y - 7}
            width={bounds.width + 14}
            height={bounds.height + 14}
            fill="none"
            stroke="var(--brand-2)"
            strokeWidth="1"
            strokeDasharray="4 4"
            pointerEvents="none"
          />
        )}
      </svg>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-current/10 px-5 py-3">
        <div className="flex items-center gap-2 text-[10px] opacity-50">
          <span className="size-1.5 rounded-full bg-brand-3" />
          <span role="status">
            {message ||
              `${shapes.length} objects · ${tool === "select" ? "Select and move" : `Draw with ${tool}`}`}
          </span>
        </div>
        <span className="flex items-center gap-1 text-[10px] opacity-35">
          Built for early thinking. <ArrowUpRight size={11} />
        </span>
      </footer>
      <div className="flex flex-wrap items-center gap-2 border-t border-current/10 px-5 py-2 text-[10px]">
        <span className="opacity-35">Objects</span>
        {shapes.map((shape, i) => (
          <button
            key={shape.id}
            aria-label={`Select ${shape.type} ${i + 1}`}
            aria-pressed={selected === shape.id}
            onClick={() => {
              setTool("select");
              setSelected(shape.id);
              svg.current?.focus();
            }}
            className="rounded border border-current/10 px-2 py-1 hover:bg-current/5"
            style={{
              background:
                selected === shape.id
                  ? dark
                    ? "var(--border)"
                    : "var(--surface-3)"
                  : undefined,
            }}
          >
            {shape.type} {i + 1}
          </button>
        ))}
      </div>
    </section>
  );
}
export default WhiteboardCanvas;
