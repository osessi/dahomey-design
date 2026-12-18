"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { cn } from "@/lib/utils";

export type TocEntry = { id: string; label: string };

const ROW = 30;
/** Active section: the last one whose top has passed the reading line (px from the top). */
const readingLine = () => Math.min(window.innerHeight * 0.35, 160);

const yOf = (i: number) => ROW / 2 + i * ROW;
/** Path from the top of the trace to node `i`: down the spine, then a short bend to the pad. */
const litPath = (i: number) => `M6 0V${yOf(i) - 6}L12 ${yOf(i)}H18`;

function useActiveSection(ids: string[]) {
  const [active, setActive] = React.useState(0);
  // A section picked in the list stays active while it is on screen, even when
  // the page cannot scroll it up to the reading line (short last sections).
  const pinned = React.useRef<number | null>(null);

  React.useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const sections = ids.map((id) => document.getElementById(id));
      if (pinned.current !== null) {
        const box = sections[pinned.current]?.getBoundingClientRect();
        if (box && box.top < window.innerHeight && box.bottom > 0) return;
        pinned.current = null;
      }
      const line = readingLine();
      let index = 0;
      sections.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= line) index = i;
      });
      // At the very bottom, short last sections can never reach the line.
      const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (bottom) index = ids.length - 1;
      setActive(index);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    // The reader scrolls by hand again: follow the page.
    const release = () => {
      pinned.current = null;
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchmove", release, { passive: true });
    window.addEventListener("keydown", release);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchmove", release);
      window.removeEventListener("keydown", release);
    };
  }, [ids]);

  const pick = React.useCallback((index: number) => {
    pinned.current = index;
    setActive(index);
  }, []);

  return [active, pick] as const;
}

/**
 * « Sur cette page » drawn as a circuit: a thin trace with one pad per
 * section. The trace lights up to the section being read, and a spark runs
 * along the lit part. Still under prefers-reduced-motion.
 */
export function CircuitToc({ entries, className }: { entries: TocEntry[]; className?: string }) {
  const t = useTranslations("toc");
  const ids = React.useMemo(() => entries.map((e) => e.id), [entries]);
  const [active, setActive] = useActiveSection(ids);
  const lit = React.useRef<SVGPathElement>(null);
  const root = React.useRef<HTMLDivElement>(null);
  const height = yOf(entries.length - 1) + ROW / 2;

  // Marks the circuit as live (hydrated), for tests and styles.
  React.useEffect(() => {
    root.current?.setAttribute("data-ready", "");
  }, []);

  // Redraw the lit trace from the top each time the active section changes.
  React.useEffect(() => {
    const path = lit.current;
    if (!path) return;
    path.style.transition = "none";
    path.style.strokeDashoffset = "1000";
    void path.getBoundingClientRect();
    path.style.transition = "";
    const frame = requestAnimationFrame(() => {
      path.style.strokeDashoffset = "0";
    });
    return () => cancelAnimationFrame(frame);
  }, [active]);

  const branches = entries
    .map((_, i) => `M6 ${yOf(i) - 6}L${(i % 2 ? 14 : 18) - 6} ${yOf(i)}H20`)
    .join("");

  function go(event: React.MouseEvent<HTMLAnchorElement>, index: number) {
    const target = document.getElementById(entries[index].id);
    if (!target) return;
    event.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${entries[index].id}`);
    setActive(index);
  }

  return (
    <nav aria-label={t("onThisPage")} className={className}>
      <h2 className="mb-3 text-xs font-semibold text-muted-foreground">{t("onThisPage")}</h2>
      <div ref={root} className="relative ps-[26px]" data-testid="circuit">
        <svg width="24" height={height} className="absolute top-0 start-0 overflow-visible rtl:-scale-x-100" aria-hidden="true">
          <path className="dh-circuit-trace" d={`M6 0V${height}${branches}`} />
          <path
            ref={lit}
            className="dh-circuit-lit"
            d={litPath(active)}
            pathLength={1000}
            strokeDasharray={1000}
            strokeDashoffset={0}
          />
          {entries.map((entry, i) => (
            <circle
              key={entry.id}
              className="dh-circuit-node"
              data-node={entry.id}
              data-lit={i < active || undefined}
              data-active={i === active || undefined}
              cx={21}
              cy={yOf(i)}
              r={3}
            />
          ))}
          <circle key={active} className="dh-circuit-spark" r={1.8}>
            <animateMotion dur="1.8s" repeatCount="indefinite" path={litPath(active)} />
          </circle>
        </svg>
        <ul>
          {entries.map((entry, i) => (
            <li key={entry.id}>
              <a
                href={`#${entry.id}`}
                onClick={(e) => go(e, i)}
                aria-current={i === active ? "location" : undefined}
                className={cn(
                  "block h-[30px] truncate text-[13px] leading-[30px] text-[var(--faint)] transition-colors duration-200 hover:text-foreground",
                  i === active && "text-foreground",
                )}
              >
                {entry.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
