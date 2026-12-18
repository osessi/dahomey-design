"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, useSyncExternalStore, type ComponentType, type ReactNode } from "react";
import { loadFigures } from "@/lib/ifa/figures";
import type { Suggestion } from "@/lib/ifa/library";
import type { Figure } from "@/registry/dahomey/ui/isometric/types";
import type { OrbProps } from "@/registry/dahomey/ui/orb/orb";
import type { OrbState } from "@/registry/dahomey/ui/orb/look";
import { DEMOS } from "../demos";
import { StillOrb } from "../lazy-orb";

// The figure engine loads with the first isometric preview, not with the panel.
const Isometric = dynamic(() => import("@/registry/dahomey/ui/isometric/isometric").then((m) => m.Isometric));

/** Width the demos are laid out at before being scaled down to the card. */
const STAGE_WIDTH = 380;
/** Gap kept around a scaled demo, in card pixels. */
const STAGE_INSET = 10;
const ORB_SIZE = 84;
const REDUCED = "(prefers-reduced-motion: reduce)";

/** The orb items (orb, orb-listening…): their live demo is three.js, loaded only on request. */
const isOrb = (name: string) => name === "orb" || name.startsWith("orb-");

function subscribeReduced(onChange: () => void) {
  const mql = window.matchMedia(REDUCED);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

function useReducedMotion() {
  return useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
}

/** True once the element has come near the visible part of the panel; it stays true. */
function useSeen(ref: React.RefObject<HTMLElement | null>): boolean {
  // Without IntersectionObserver (old browsers, tests), everything counts as seen.
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { root: el.closest<HTMLElement>("[data-ifa-scroll]"), rootMargin: "120px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, seen]);
  return seen;
}

/** A demo that throws leaves an empty preview, never a broken panel. */
class PreviewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * The live mini-preview of a suggestion: the real component's demo scaled down, the real
 * isometric figure, or the icon's SVG. Nothing mounts before the card nears the view.
 */
export function MiniPreview({ suggestion }: { suggestion: Suggestion }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useSeen(ref);
  return (
    <div
      ref={ref}
      data-testid="ifa-preview"
      data-kind={suggestion.kind}
      data-seen={seen || undefined}
      className="relative h-[124px] overflow-hidden rounded-md bg-background"
    >
      {seen && (
        <PreviewBoundary>
          <PreviewBody suggestion={suggestion} />
        </PreviewBoundary>
      )}
    </div>
  );
}

function PreviewBody({ suggestion }: { suggestion: Suggestion }) {
  switch (suggestion.kind) {
    case "isometric":
      return <FigurePreview slug={suggestion.slug} />;
    case "icon":
      return (
        <div
          aria-hidden
          className="grid size-full place-items-center text-foreground [&_svg]:size-14"
          // Markup made by the site's own icon engine from its generated data.
          dangerouslySetInnerHTML={{ __html: suggestion.svg }}
        />
      );
    default: {
      if (isOrb(suggestion.name)) return <OrbPreview name={suggestion.name} title={suggestion.title} />;
      const Demo = DEMOS[suggestion.name];
      return Demo ? (
        <FitStage>
          <Demo />
        </FitStage>
      ) : null;
    }
  }
}

/**
 * Lays the demo out at STAGE_WIDTH, then scales it to fit the card (never up). The stage is
 * inert and hidden from assistive tech: it is a picture of the component, the card's buttons
 * are the way in.
 */
function FitStage({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const outer = box.current;
    const inner = stage.current;
    if (!outer || !inner) return;
    const fit = () => {
      const w = inner.offsetWidth;
      const h = inner.offsetHeight;
      if (!w || !h) return;
      setScale(Math.min(1, (outer.clientWidth - STAGE_INSET * 2) / w, (outer.clientHeight - STAGE_INSET * 2) / h));
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(fit);
    observer.observe(outer);
    observer.observe(inner);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} aria-hidden inert className="pointer-events-none absolute inset-0 select-none">
      <div
        ref={stage}
        className="absolute top-1/2 left-1/2 grid place-items-center"
        style={{
          width: STAGE_WIDTH,
          transform: `translate(-50%, -50%) scale(${scale})`,
          visibility: scale ? "visible" : "hidden",
        }}
      >
        {children}
      </div>
    </div>
  );
}

function FigurePreview({ slug }: { slug: string }) {
  const [figure, setFigure] = useState<Figure | null>(null);
  useEffect(() => {
    let alive = true;
    loadFigures()
      .then((all) => {
        if (alive) setFigure(all.find((f) => f.slug === slug) ?? null);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [slug]);
  if (!figure) return null;
  return <Isometric figure={figure} aria-hidden className="absolute inset-0 m-auto h-full w-auto max-w-full p-1" />;
}

let LoadedOrb: ComponentType<OrbProps> | null = null;

/**
 * The orb's still vector drawing (the component's own fallback, in the theme's colours), and
 * « Animer » to load three.js and run the live orb in its place. Under reduced motion it
 * stays still and the button is not offered.
 */
function OrbPreview({ name, title }: { name: string; title: string }) {
  const state = (name === "orb" ? "listening" : name.slice("orb-".length)) as OrbState;
  const reduced = useReducedMotion();
  const [Live, setLive] = useState<ComponentType<OrbProps> | null>(null);
  const [loading, setLoading] = useState(false);

  function animate() {
    if (LoadedOrb) {
      setLive(() => LoadedOrb);
      return;
    }
    setLoading(true);
    import("@/registry/dahomey/ui/orb/orb")
      .then((m) => {
        LoadedOrb = m.Orb;
        setLive(() => m.Orb);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  const playing = Live && !reduced;
  return (
    <>
      <div aria-hidden className="absolute inset-0 grid place-items-center" data-orb-preview={playing ? "live" : "still"}>
        {playing ? <Live state={state} size={ORB_SIZE} aria-hidden /> : <StillOrb state={state} size={ORB_SIZE} aria-hidden />}
      </div>
      {!reduced && !Live && (
        <button
          type="button"
          onClick={animate}
          disabled={loading}
          aria-label={`Animer l'aperçu : ${title}`}
          className="absolute right-1.5 bottom-1.5 inline-flex h-6 items-center gap-1 rounded-sm bg-surface-2 px-2 text-[11px] text-muted-foreground transition-colors hover:bg-surface-3 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60 motion-reduce:transition-none"
        >
          <svg viewBox="0 0 24 24" className="size-3" fill="currentColor" aria-hidden>
            <path d="M8 5.5v13l10-6.5z" />
          </svg>
          Animer
        </button>
      )}
    </>
  );
}
