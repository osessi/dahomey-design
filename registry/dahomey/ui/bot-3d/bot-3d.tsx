"use client";

import {
  useEffect,
  type PointerEvent,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type HTMLAttributes,
  type MouseEvent,
  type Ref,
} from "react";

import { BOT3D_ACCESSORIES_FOR, BOT3D_EYES_FOR, fitLook, type Bot3DAccessory, type Bot3DEyes, type Bot3DKind, type Bot3DState, type BotLook } from "./motion";
import { attachBot, type ViewHandle, type ViewProps } from "./stage";

export type { Bot3DAccessory, Bot3DEyes, Bot3DKind, Bot3DState, BotLook } from "./motion";
export { BOT3D_ACCESSORIES, BOT3D_ACCESSORIES_FOR, BOT3D_EYES, BOT3D_EYES_FOR, BOT3D_KINDS, BOT3D_STATES, fitLook } from "./motion";
export { renderBotPng } from "./stage";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const hasMatchMedia = () => typeof window !== "undefined" && typeof window.matchMedia === "function";
function subscribeReduced(onChange: () => void) {
  if (!hasMatchMedia()) return () => undefined;
  const q = window.matchMedia(REDUCED_MOTION);
  q.addEventListener?.("change", onChange);
  return () => q.removeEventListener?.("change", onChange);
}
const reducedNow = () => hasMatchMedia() && window.matchMedia(REDUCED_MOTION).matches;

/** A colour prop as the canvas reads it: `var(--token)` is looked up on `el` first. */
export function cssColor(value: string | undefined, el: Element): string {
  if (!value) return "";
  const token = /^var\((--[\w-]+)\)$/.exec(value.trim());
  return resolveColor(token ? getComputedStyle(el).getPropertyValue(token[1]!).trim() : value);
}

/** Any CSS colour (hex, rgb, oklch…) as `rgb(r, g, b)`, through a 1×1 2D canvas; "" when unreadable. */
let probe: CanvasRenderingContext2D | null = null;
function resolveColor(css: string): string {
  if (!css) return "";
  try {
    probe ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!probe) return "";
    const sentinel = "rgba(1, 2, 3, 0)";
    probe.fillStyle = sentinel;
    probe.fillStyle = css;
    if (probe.fillStyle === sentinel) return "";
    probe.clearRect(0, 0, 1, 1);
    probe.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
    return a ? `rgb(${r}, ${g}, ${b})` : "";
  } catch {
    return "";
  }
}

export interface Bot3DProps extends Omit<HTMLAttributes<HTMLElement>, "onClick" | "children" | "color" | "role"> {
  /** Body archetype: Ifa's glass orb, a glazed cube with a screen, a porcelain drone. */
  kind?: Bot3DKind;
  /** Eye style: Ifa's almonds (default), round, vertical pills, or one visor band. */
  eyes?: Bot3DEyes;
  /** What the head wears. Default: headphones on the orb, an antenna on the cube, nothing on the drone. */
  accessory?: Bot3DAccessory;
  /** A small variation of proportions, -1..1 (default 0). */
  variant?: number;
  /** What the agent is doing. */
  state?: Bot3DState;
  /** Width and height in CSS pixels. */
  size?: number;
  /** Body colour: any CSS colour or `var(--token)`; the theme's `--primary` by default. */
  color?: string;
  /** Light colour of eyes, rings and accents (CSS colour or `var(--token)`); `--brand-2` by default. */
  accent?: string;
  /**
   * Audio level 0..1 while speaking or listening: a number, or a function read every frame
   * (an analyser, a ref). A made-up voice moves the bot when absent.
   */
  level?: number | (() => number);
  /** Eyes and head follow the pointer anywhere in the page. */
  followPointer?: boolean;
  /** Makes the bot a button; a click also gives happy eyes and a hop. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Accessible name; without it the bot is decorative. */
  label?: string;
  /** A still image shown when WebGL is not available. */
  fallbackSrc?: string;
}

/**
 * A living 3D bot, drawn in real time by WebGL (three.js). Every bot on the page shares one
 * renderer: it renders while the bot is on screen and something moves. Under reduced motion
 * the bot is one still frame of the same scene; without WebGL, `fallbackSrc` shows.
 */
export function Bot3D({
  kind = "orb",
  eyes,
  accessory,
  variant = 0,
  state = "idle",
  size = 160,
  color,
  accent,
  level,
  followPointer = true,
  onClick,
  label,
  fallbackSrc,
  className,
  style,
  onPointerEnter,
  onPointerLeave,
  ...rest
}: Bot3DProps) {
  const wrapRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handle = useRef<ViewHandle | null>(null);
  const [failed, setFailed] = useState(false);
  const reduced = useSyncExternalStore(subscribeReduced, reducedNow, () => false);
  // Eyes and accessories the body does not offer fall back to its own defaults.
  const look: BotLook = fitLook({
    kind,
    eyes: eyes ?? BOT3D_EYES_FOR[kind][0]!,
    accessory: accessory ?? BOT3D_ACCESSORIES_FOR[kind][0]!,
    variant,
  });
  const lookId = `${look.kind}|${look.eyes}|${look.accessory}|${look.variant}`;

  // Read by the stage without re-attaching.
  const live = useRef({ color, accent, level });
  useEffect(() => {
    live.current = { color, accent, level };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || failed) return;
    const colors: ViewProps["colors"] = () => {
      const el = wrapRef.current ?? canvas;
      return {
        primary: cssColor(live.current.color, el) || cssColor("var(--primary)", el),
        second: cssColor(live.current.accent, el) || cssColor("var(--brand-2)", el),
        third: cssColor("var(--brand-3)", el),
      };
    };
    const h = attachBot(
      canvas,
      {
        look,
        state,
        colors,
        level: () => {
          const l = live.current.level;
          return typeof l === "function" ? l() : l;
        },
        followPointer,
        reduced,
      },
      () => setFailed(true),
    );
    handle.current = h;
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => h.resize()) : null;
    ro?.observe(canvas);
    return () => {
      ro?.disconnect();
      h.detach();
      handle.current = null;
    };
    // Kind, state and options travel through `update` below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failed]);

  useEffect(() => {
    handle.current?.update({ look, state, followPointer, reduced });
    // `lookId` stands for the look's content.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lookId, state, followPointer, reduced]);
  useEffect(() => {
    handle.current?.recolor();
  }, [color, accent]);

  const box: CSSProperties = {
    position: "relative",
    display: "inline-block",
    width: size,
    height: size,
    flex: "none",
    padding: 0,
    margin: 0,
    border: 0,
    background: "transparent",
    lineHeight: 0,
    verticalAlign: "middle",
    ...style,
  };
  const content = failed ? (
    fallbackSrc ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={fallbackSrc} alt="" width={size} height={size} style={{ display: "block", width: "100%", height: "100%" }} />
    ) : null
  ) : (
    <canvas ref={canvasRef} style={{ display: "block", width: "100%", height: "100%" }} />
  );
  const hover = {
    onPointerEnter: (e: PointerEvent<HTMLElement>) => {
      handle.current?.hover(true);
      onPointerEnter?.(e);
    },
    onPointerLeave: (e: PointerEvent<HTMLElement>) => {
      handle.current?.hover(false);
      onPointerLeave?.(e);
    },
  };

  if (onClick) {
    return (
      <button
        {...rest}
        {...hover}
        ref={wrapRef as Ref<HTMLButtonElement>}
        type="button"
        aria-label={label ?? "Bot"}
        data-bot-kind={kind}
        data-bot-eyes={look.eyes}
        data-bot-accessory={look.accessory}
        data-bot-state={state}
        className={className}
        style={{ cursor: "pointer", ...box }}
        onClick={(e) => {
          handle.current?.poke();
          onClick(e);
        }}
      >
        {content}
      </button>
    );
  }
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true as const };
  return (
    <div
      {...a11y}
      {...rest}
      {...hover}
      ref={wrapRef as Ref<HTMLDivElement>}
      data-bot-kind={kind}
      data-bot-eyes={look.eyes}
      data-bot-accessory={look.accessory}
      data-bot-state={state}
      className={className}
      style={box}
    >
      {content}
    </div>
  );
}
