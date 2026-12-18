"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  blinkTiming,
  cssMix,
  drawBot,
  reactAttr,
  resolveBot,
  themeColors,
  VIEW_BOX,
  type BotLayer,
  type BotNode,
  type BotParts,
  type BotState,
  type BotStyle,
} from "@/components/dahomey/bot-model";

const SIZES = { sm: 32, md: 40, lg: 56, xl: 80 } as const;

/* The motion of every bot on the page, injected once (React 19 dedupes it by href). */
const CSS = `
.dhb [data-bot-layer=blink]{transform-box:fill-box;transform-origin:center;animation:dhb-blink var(--dhb-blink,5s) var(--dhb-delay,0s) infinite}
.dhb [data-bot-layer=face],.dhb [data-bot-layer=pupils]{transition:transform .3s cubic-bezier(.2,.7,.3,1)}
.dhb[data-state=thinking] [data-bot-layer=gaze]{transform:translate(0,-2.5px);animation:dhb-gaze 2.4s ease-in-out infinite alternate}
.dhb[data-state=thinking] [data-bot-layer=think]>*{transform-box:fill-box;transform-origin:center;animation:dhb-dot 1.2s ease-in-out infinite}
.dhb[data-state=thinking] [data-bot-layer=think]>:nth-child(2){animation-delay:.15s}
.dhb[data-state=thinking] [data-bot-layer=think]>:nth-child(3){animation-delay:.3s}
.dhb[data-state=speaking] [data-bot-layer=speech]>*{transform-box:fill-box;transform-origin:center;animation:dhb-bar .7s ease-in-out infinite alternate}
.dhb[data-state=speaking] [data-bot-layer=speech]>:nth-child(1){animation-duration:.52s}
.dhb[data-state=speaking] [data-bot-layer=speech]>:nth-child(2){animation-duration:.78s;animation-delay:-.2s}
.dhb[data-state=speaking] [data-bot-layer=speech]>:nth-child(3){animation-duration:.61s;animation-delay:-.4s}
.dhb[data-state=speaking] [data-bot-layer=speech]>:nth-child(4){animation-duration:.86s;animation-delay:-.1s}
.dhb[data-state=speaking] [data-bot-layer=speech]>:nth-child(5){animation-duration:.57s;animation-delay:-.3s}
.dhb[data-state=listening] [data-bot-layer=tilt]{transform-origin:50px 62px;animation:dhb-tilt 3.2s ease-in-out infinite alternate}
.dhb[data-state=listening] [data-bot-layer=waves] path{animation:dhb-wave 1.6s ease-out infinite}
.dhb[data-state=listening] [data-bot-layer=waves] path:nth-of-type(2){animation-delay:.35s}
@keyframes dhb-blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
@keyframes dhb-gaze{from{transform:translate(-2.2px,-2.5px)}to{transform:translate(2.2px,-2.5px)}}
@keyframes dhb-dot{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-2.6px);opacity:1}}
@keyframes dhb-bar{from{transform:scaleY(.3)}to{transform:scaleY(1)}}
@keyframes dhb-tilt{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
@keyframes dhb-wave{0%{opacity:0}35%{opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.dhb *{animation:none!important;transition:none!important}}
`;

const REDUCE = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia?.(REDUCE);
  mql?.addEventListener?.("change", onChange);
  return () => mql?.removeEventListener?.("change", onChange);
}

/*
 * Pointer following, shared by every bot on the page: one pointermove listener and one
 * animation frame, whatever the number of bots. Each frame reads every rect first, then
 * writes every transform, so layout is computed once. Bots off screen are skipped.
 */
/** Refs, not elements: changing a part can replace the groups. */
type Follower = { svg: SVGSVGElement; face: React.RefObject<SVGGElement | null>; pupils: React.RefObject<SVGGElement | null>; visible: boolean };

const followers = new Set<Follower>();
let pointer: { x: number; y: number } | null = null;
let frame = 0;
let observer: IntersectionObserver | null = null;

function schedule() {
  if (!frame) frame = requestAnimationFrame(tick);
}

function tick() {
  frame = 0;
  const shown = [...followers].filter((f) => f.visible);
  // Reads, then writes.
  const boxes = pointer ? shown.map((f) => f.svg.getBoundingClientRect()) : [];
  shown.forEach((f, i) => {
    let t = "";
    const box = boxes[i];
    if (pointer && box && box.width) {
      const dx = pointer.x - (box.left + box.width / 2);
      const dy = pointer.y - (box.top + box.height / 2);
      const dist = Math.hypot(dx, dy) || 1;
      // Full turn of the eyes at about twice the avatar's size away.
      const k = Math.min(1, dist / Math.max(60, box.width * 2)) / dist;
      t = `translate(${(dx * k * 1.6).toFixed(2)}px, ${(dy * k * 1.4).toFixed(2)}px)`;
    }
    if (f.face.current) f.face.current.style.transform = t;
    if (f.pupils.current) f.pupils.current.style.transform = t;
  });
}

function onPointerMove(event: PointerEvent) {
  pointer = { x: event.clientX, y: event.clientY };
  schedule();
}

/** The pointer left the window: the eyes look ahead again. */
function onPointerGone() {
  pointer = null;
  schedule();
}

function onOutOfDocument(event: PointerEvent) {
  if (!event.relatedTarget) onPointerGone();
}

/** Registers a bot whose eyes follow the pointer; returns its unregistration. */
function follow(follower: Follower): () => void {
  followers.add(follower);
  if (followers.size === 1) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("blur", onPointerGone);
    document.addEventListener("pointerout", onOutOfDocument);
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          for (const f of followers) if (f.svg === entry.target) f.visible = entry.isIntersecting;
        }
      });
    }
  }
  observer?.observe(follower.svg);
  if (pointer) schedule();
  return () => {
    followers.delete(follower);
    observer?.unobserve(follower.svg);
    if (follower.face.current) follower.face.current.style.transform = "";
    if (follower.pupils.current) follower.pupils.current.style.transform = "";
    if (followers.size === 0) {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("blur", onPointerGone);
      document.removeEventListener("pointerout", onOutOfDocument);
      observer?.disconnect();
      observer = null;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    }
  };
}

/** Number of bots following the pointer (for tests). */
export const followerCount = () => followers.size;

/** True when the visitor asks for reduced motion; false on the server. */
function useReducedMotion(): boolean {
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia?.(REDUCE).matches ?? false,
    () => false,
  );
}

export type BotAvatarProps = Omit<React.SVGProps<SVGSVGElement>, "ref" | "color"> & {
  /** Any string: an agent's name or id. The same seed always gives the same bot. */
  seed: string;
  /** Parts chosen by hand; the others come from the seed. */
  parts?: Partial<BotParts>;
  /** Flat (default), line or duotone. */
  variant?: BotStyle;
  /** What the agent is doing: each state has its own motion. */
  state?: BotState;
  /** Replaces the body colour (the theme's tone). Any CSS colour. */
  color?: string;
  /** Replaces the accent colour (antenna tips, cheeks…). Any CSS colour. */
  accent?: string;
  /** sm 32, md 40, lg 56, xl 80, or any number of pixels. */
  size?: keyof typeof SIZES | number;
  /** The tinted square behind the bot. */
  background?: boolean;
  /** Rounded square (default) or circle tile. */
  shape?: "rounded" | "circle";
  /** Whether the eyes follow the pointer. Off, or under reduced motion, they look ahead. */
  interactive?: boolean;
  /** Accessible name. Defaults to `seed` (« Bot » when empty); pass `""` for a decorative avatar. */
  alt?: string;
  /** Words added to the accessible name for each state, e.g. `{ thinking: "réfléchit" }`. */
  stateLabels?: Partial<Record<BotState, string>>;
};

const STATE_WORDS: Record<BotState, string> = { idle: "", thinking: "thinking", speaking: "speaking", listening: "listening" };

function BotAvatarImpl({
  seed,
  parts,
  variant = "flat",
  state = "idle",
  color,
  accent,
  size = "md",
  background = true,
  shape = "rounded",
  interactive = true,
  alt,
  stateLabels,
  className,
  style,
  ...props
}: BotAvatarProps) {
  // Keyed on the parts' content: an inline `parts={{ … }}` has a new identity every render.
  const partsKey = parts ? JSON.stringify(parts) : "";
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const bot = React.useMemo(() => resolveBot(seed, parts), [seed, partsKey]);
  const nodes = React.useMemo(
    () => drawBot(bot, themeColors(bot, { color, accent }), cssMix, { style: variant, background, shape, state }),
    [bot, color, accent, variant, background, shape, state],
  );
  const reduced = useReducedMotion();
  const following = interactive && !reduced && state !== "thinking";
  const svgRef = React.useRef<SVGSVGElement>(null);
  const faceRef = React.useRef<SVGGElement>(null);
  const pupilsRef = React.useRef<SVGGElement>(null);

  // The eyes look toward the pointer, anywhere on the page (one shared listener).
  React.useEffect(() => {
    const svg = svgRef.current;
    if (!following || !svg) return;
    return follow({ svg, face: faceRef, pupils: pupilsRef, visible: true });
  }, [following]);

  const px = typeof size === "number" ? size : SIZES[size];
  const name = alt ?? (seed || "Bot");
  const doing = stateLabels?.[state] ?? STATE_WORDS[state];
  const label = name && doing ? `${name}, ${doing}` : name;
  const blink = blinkTiming(seed);
  const refs: Partial<Record<BotLayer, React.Ref<SVGGElement>>> = { face: faceRef, pupils: pupilsRef };

  const render = (node: BotNode, key: number): React.ReactNode => {
    const attrs: Record<string, string | number | React.Ref<SVGGElement>> = {};
    for (const [k, v] of Object.entries(node.attrs)) attrs[reactAttr(k)] = v;
    if (node.id) {
      attrs["data-bot-layer"] = node.id;
      const ref = refs[node.id];
      if (ref) attrs.ref = ref;
    }
    return React.createElement(node.tag, { key, ...attrs }, node.children?.map(render));
  };

  return (
    <>
      <style href="dahomey-bot-avatar" precedence="default">
        {CSS}
      </style>
      <svg
        ref={svgRef}
        viewBox={VIEW_BOX}
        width={px}
        height={px}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
        data-state={state}
        data-variant={variant}
        data-head={bot.head}
        data-eyes={bot.eyes}
        data-mouth={bot.mouth}
        data-antenna={bot.antenna}
        data-ears={bot.ears}
        data-accessory={bot.accessory}
        className={cn("dhb shrink-0 select-none", className)}
        style={{ "--dhb-blink": `${blink.period}s`, "--dhb-delay": `${blink.delay}s`, ...style } as React.CSSProperties}
        {...props}
      >
        {nodes.map(render)}
      </svg>
    </>
  );
}

/**
 * A bot face for an AI agent or a chatbot, generated from a seed: head, eyes, mouth,
 * antenna, ears and accessory, in the theme's colours. It blinks, follows the pointer
 * with its eyes, and shows what the agent is doing (thinking, speaking, listening).
 */
export const BotAvatar = React.memo(BotAvatarImpl);
BotAvatar.displayName = "BotAvatar";
