"use client";

/*
 * The choreography follows Tween UI « Loader Line Fold » (github.com/StaticMania/tween-ui,
 * MIT License, Copyright (c) 2026 StaticMania), rewritten without GSAP on motion.
 */

import { animate, stagger } from "motion";
import { type ComponentPropsWithoutRef, type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const OUT = [0.22, 1, 0.36, 1] as const;
const EXPO = [0.16, 1, 0.3, 1] as const;
const IN_OUT = [0.76, 0, 0.24, 1] as const;
const ASSET_TIMEOUT = 6000;
const label = "font-mono text-[11px] font-medium tracking-[0.08em] uppercase";
// The panel is always dark: a dark primary (the light « encre » theme) is lifted to stay visible.
const LIFT = "supports-[color:oklch(from_red_l_c_h)]:[--llf-accent:oklch(from_var(--primary)_max(l,0.7)_c_h)]";

function assetsReady(content: HTMLElement | null): Promise<unknown> {
  const images = Array.from(content?.querySelectorAll("img") ?? []).map((img) => img.decode().catch(() => undefined));
  return Promise.race([Promise.all([document.fonts?.ready, ...images]), new Promise((r) => setTimeout(r, ASSET_TIMEOUT))]);
}

function Clock({ timeZone }: { timeZone?: string }) {
  const [time, setTime] = useState("--:--");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("fr-FR", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    let timer = 0;
    const tick = () => {
      setTime(format.format(new Date()));
      timer = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, [timeZone]);
  return <time className="tabular-nums">{time}</time>;
}

export type LoaderLineFoldProps = Omit<ComponentPropsWithoutRef<"section">, "children"> & {
  /** The word that rises letter by letter. */
  wordmark?: string;
  /** Left caption of the bottom line, before the local time. */
  location?: string;
  /** IANA time zone of the clock (the visitor's by default). */
  timeZone?: string;
  /** Right caption of the bottom line. */
  credit?: string;
  /** Seconds the counter takes to reach 90 %. */
  minDuration?: number;
  /** Resolves when the page is ready; by default fonts and the images of `children`. */
  ready?: () => Promise<unknown>;
  /** Cover the whole window (fixed, scroll locked) instead of the section. */
  fullscreen?: boolean;
  /** Speed factor: 2 plays twice as fast. */
  pace?: number;
  /** A sessionStorage key: once set, the loader is skipped for the rest of the visit. */
  once?: string;
  onComplete?: () => void;
  /** The page the loader opens onto. */
  children?: ReactNode;
};

/**
 * An intro loader: a wordmark rises letter by letter over a dark panel while a hairline fills
 * to 100 % with a running counter, the local time and a credit. Then the letters leave, the
 * line folds to the middle and the panel opens from the centre like a window, onto the page,
 * which settles from a slight zoom. aria-busy while it runs; skipped under prefers-reduced-motion.
 */
export function LoaderLineFold({
  wordmark = "Dahomey",
  location = "Cotonou",
  timeZone,
  credit,
  minDuration = 1.6,
  ready,
  fullscreen = false,
  pace = 1,
  once,
  onComplete,
  children,
  className,
  ...props
}: LoaderLineFoldProps) {
  const [done, setDone] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const onCompleteRef = useRef(onComplete);
  const readyRef = useRef(ready);
  useEffect(() => {
    onCompleteRef.current = onComplete;
    readyRef.current = ready;
  });

  useEffect(() => {
    const [content, panel, word, line, track, fill, count, meta] = [
      contentRef.current,
      panelRef.current,
      wordRef.current,
      lineRef.current,
      trackRef.current,
      fillRef.current,
      countRef.current,
      metaRef.current,
    ];
    let seen = false;
    try {
      seen = once !== undefined && sessionStorage.getItem(once) === "1";
    } catch {}
    if (!panel || !word || !line || !track || !fill || !count || !meta || seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onCompleteRef.current?.();
      const id = requestAnimationFrame(() => setDone(true));
      return () => cancelAnimationFrame(id);
    }
    if (once !== undefined) {
      try {
        sessionStorage.setItem(once, "1");
      } catch {}
    }

    const s = (seconds: number) => seconds / pace;
    const lock = (on: boolean) => {
      if (fullscreen) document.documentElement.style.overflow = on ? "hidden" : "";
    };
    lock(true);

    const chars = Array.from(word.querySelectorAll<HTMLElement>("[data-char]"));
    const controls: { stop: () => void }[] = [];
    const run = <T extends { stop: () => void }>(c: T) => (controls.push(c), c);

    const countWidth = count.offsetWidth;
    const render = (value: number) => {
      const p = value / 100;
      fill.style.transform = `scaleX(${p})`;
      count.textContent = `${String(Math.round(value)).padStart(3, "0")}%`;
      count.style.left = `${Math.max(countWidth, p * line.offsetWidth)}px`;
    };
    render(0);
    word.style.opacity = "1";
    if (content) Object.assign(content.style, { transform: "scale(1.25)", filter: "brightness(0.2)" });

    run(animate(chars, { y: ["110%", "0%"] }, { duration: s(1.1), ease: OUT, delay: stagger(s(0.06), { startDelay: s(0.15) }) }));
    run(animate([meta, count], { opacity: [0, 1], y: [12, 0] }, { duration: s(0.8), ease: OUT, delay: s(0.35) }));
    run(animate(track, { scaleX: [0, 1] }, { duration: s(1), ease: IN_OUT, delay: s(0.2) }));
    const counting = run(animate(0, 90, { duration: s(minDuration), delay: s(0.4), ease: [0.45, 0, 0.55, 1], onUpdate: render }));

    const cut = (w: number, h: number) => {
      const [l, r, t, b] = [50 - 51 * w, 50 + 51 * w, 50 - 51 * h, 50 + 51 * h];
      panel.style.clipPath = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${l}% ${t}%, ${r}% ${t}%, ${r}% ${b}%, ${l}% ${b}%, ${l}% ${t}%)`;
    };
    const timers: number[] = [];
    const later = (seconds: number, fn: () => void) => timers.push(window.setTimeout(fn, s(seconds) * 1000));

    const exit = () => {
      const stage = panel.getBoundingClientRect();
      const box = line.getBoundingClientRect();
      const toMiddle = stage.top + stage.height / 2 - (box.top + box.height / 2);
      run(animate(chars, { y: "-110%" }, { duration: s(0.7), ease: IN_OUT, delay: stagger(s(0.04)) }));
      run(animate([meta, count], { opacity: 0, y: 10 }, { duration: s(0.4), ease: [0.55, 0, 1, 0.45] }));
      run(animate(track, { opacity: 0 }, { duration: s(0.4), delay: s(0.1) }));
      run(animate(line, { y: toMiddle }, { duration: s(0.9), ease: IN_OUT, delay: s(0.15) }));
      fill.style.transformOrigin = "50% 50%";
      run(animate(fill, { scaleX: 0 }, { duration: s(0.6), ease: IN_OUT, delay: s(1) }));
      const hole = { w: 0, h: 0 };
      run(animate(0, 1, { duration: s(1.3), ease: IN_OUT, delay: s(1.25), onUpdate: (w) => cut((hole.w = w), hole.h) }));
      run(animate(0, 1, { duration: s(1.3), ease: IN_OUT, delay: s(1.35), onUpdate: (h) => cut(hole.w, (hole.h = h)) }));
      later(1.25, () => onCompleteRef.current?.());
      if (content) run(animate(content, { scale: [1.25, 1], filter: ["brightness(0.2)", "brightness(1)"] }, { duration: s(2.4), ease: EXPO, delay: s(1.25) }));
      later(2.65, () => {
        lock(false);
        setDone(true);
      });
      later(3.7, () => {
        if (content) Object.assign(content.style, { transform: "", filter: "" });
      });
    };

    let cancelled = false;
    Promise.all([(readyRef.current ?? (() => assetsReady(content)))(), counting.finished]).then(() => {
      if (cancelled) return;
      run(animate(90, 100, { duration: s(0.45), ease: [0.33, 1, 0.68, 1], onUpdate: render, onComplete: exit }));
    });

    return () => {
      cancelled = true;
      for (const c of controls) c.stop();
      for (const t of timers) window.clearTimeout(t);
      if (content) Object.assign(content.style, { transform: "", filter: "" });
      lock(false);
    };
  }, [fullscreen, minDuration, once, pace]);

  const year = new Date().getFullYear();
  return (
    <section
      aria-busy={!done}
      className={cn("relative w-full", !fullscreen && "isolate h-full min-h-[540px] overflow-hidden sm:min-h-[600px]", className)}
      {...props}
    >
      <div ref={contentRef} className={cn("w-full", !fullscreen && "absolute inset-0")}>
        {children}
      </div>
      {done ? null : (
        <div aria-hidden="true" className={cn("@container inset-0 text-[#f5f6f0] [--llf-accent:var(--primary)] motion-reduce:hidden", LIFT, fullscreen ? "fixed z-[1000]" : "absolute z-10")}>
          <div ref={panelRef} className="absolute inset-0 bg-[#0d0e0b]" />
          <div className="absolute inset-0 grid place-items-center">
            <p
              ref={wordRef}
              className="pb-[0.04em] text-[min(17cqw,224px)] leading-[0.85] font-semibold tracking-[-0.05em] whitespace-nowrap opacity-0 @3xl:text-[min(14cqw,224px)]"
            >
              {Array.from(wordmark).map((ch, i) => (
                <span key={i} className="-mx-[0.1em] -my-[0.08em] inline-block overflow-hidden px-[0.1em] py-[0.08em] align-bottom">
                  <span data-char="" className="inline-block whitespace-pre" style={{ transform: "translateY(110%)" }}>
                    {ch}
                  </span>
                </span>
              ))}
            </p>
          </div>
          <div className="absolute inset-x-0 bottom-0 px-5 pb-8 sm:px-8 @5xl:px-12 @5xl:pb-12">
            <div ref={lineRef} className="relative h-px w-full">
              <div ref={trackRef} className="absolute inset-0 origin-left scale-x-0 bg-[#f5f6f0]/16" />
              <div ref={fillRef} className="absolute inset-0 origin-left scale-x-0 bg-[var(--llf-accent)]" />
              <span ref={countRef} className={cn(label, "absolute bottom-3 left-0 -translate-x-full text-[var(--llf-accent)] tabular-nums opacity-0")}>
                000%
              </span>
            </div>
            <div ref={metaRef} className={cn(label, "mt-4 flex justify-between gap-6 text-[#f5f6f0]/55 opacity-0")}>
              <span>
                {location} {"//"} <Clock timeZone={timeZone} />
              </span>
              <span suppressHydrationWarning>{credit ?? `${wordmark} ©${year}`}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
