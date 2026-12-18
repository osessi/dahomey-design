"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";

export type LegalSection = { id: string; title: string; body: React.ReactNode };

/** Reading time in whole minutes (at least one) for a word count, at about 220 words a minute. */
export function readingMinutes(words: number): number {
  return Math.max(1, Math.round(words / 220));
}

function countWords(node: React.ReactNode): number {
  if (node == null || typeof node === "boolean") return 0;
  if (typeof node === "string" || typeof node === "number") return String(node).split(/\s+/).filter(Boolean).length;
  if (Array.isArray(node)) return node.reduce<number>((n, c) => n + countWords(c), 0);
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return countWords(node.props.children);
  return 0;
}

/**
 * A legal page (terms, privacy, notice): a title block with the update date and the reading
 * time, a table of contents that follows the reader (the section in view is marked), and
 * numbered sections with a link anchor on each heading. Two columns from 36rem of container;
 * below, the contents fold into a disclosure above the text. Plain prose, set for reading.
 */
export function LegalPage({
  title,
  eyebrow = "Document",
  updated,
  intro,
  sections,
  contentsLabel = "Sommaire",
  updatedLabel = "Mis à jour le",
  minutesLabel = (n: number) => `${n} min de lecture`,
  anchorLabel = (title: string) => `Lien vers « ${title} »`,
  stickyTop = 96,
  className,
}: {
  title: string;
  eyebrow?: string;
  /** The date of the last update, as you want it printed: « 3 décembre 2026 ». */
  updated?: string;
  intro?: React.ReactNode;
  sections: LegalSection[];
  contentsLabel?: string;
  updatedLabel?: string;
  minutesLabel?: (minutes: number) => string;
  anchorLabel?: (title: string) => string;
  /** The gap left above the sticky contents, in px (under a fixed header). */
  stickyTop?: number;
  className?: string;
}) {
  const [active, setActive] = React.useState(sections[0]?.id);
  const minutes = React.useMemo(
    () => readingMinutes(sections.reduce((n, s) => n + countWords(s.body) + countWords(s.title), countWords(intro))),
    [sections, intro],
  );

  React.useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const els = sections.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        const first = sections.find((s) => seen.get(s.id));
        if (first) setActive(first.id);
      },
      { rootMargin: `-${stickyTop}px 0px -55% 0px` },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections, stickyTop]);

  const contents = (
    <ol className="grid gap-px">
      {sections.map((s, i) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            aria-current={active === s.id ? "location" : undefined}
            className={cn(
              "group/toc relative grid grid-cols-[28px_minmax(0,1fr)] items-baseline rounded-md px-2 py-1.5 text-[13px] leading-snug text-muted-foreground transition-colors hover:text-foreground aria-[current=location]:bg-[var(--surface-2,var(--muted))] aria-[current=location]:text-foreground motion-reduce:transition-none",
              FOCUS,
            )}
          >
            <span className="font-mono text-[11px] text-[var(--faint,var(--muted-foreground))] tabular-nums group-aria-[current=location]/toc:text-primary">{String(i + 1).padStart(2, "0")}</span>
            <span>{s.title}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <article className={cn("@container w-full text-foreground", className)}>
      <header className="max-w-[46rem] pb-8">
        <p className="font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase">{eyebrow}</p>
        <h1 className="mt-3 text-[clamp(28px,5cqi,44px)] leading-[1.05] font-semibold tracking-[-0.035em] text-balance">{title}</h1>
        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11.5px] text-muted-foreground">
          {updated ? (
            <span>
              {updatedLabel} <time className="text-foreground">{updated}</time>
            </span>
          ) : null}
          {updated ? <span aria-hidden="true" className="size-1 rotate-45 bg-[var(--faint,var(--muted-foreground))]" /> : null}
          <span>{minutesLabel(minutes)}</span>
        </p>
        {intro ? <div className="mt-5 text-[15.5px] leading-[1.7] text-muted-foreground">{intro}</div> : null}
      </header>

      <div className="grid gap-8 border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] pt-8 @min-[36rem]:grid-cols-[168px_minmax(0,1fr)] @min-[36rem]:gap-8 @min-[56rem]:grid-cols-[220px_minmax(0,1fr)] @min-[56rem]:gap-14">
        <nav aria-label={contentsLabel}>
          <details className="group/details rounded-lg bg-[var(--surface-1,var(--card))] @min-[36rem]:hidden">
            <summary className={cn("flex cursor-pointer list-none items-center justify-between rounded-lg px-3 py-2.5 text-[13px] font-medium [&::-webkit-details-marker]:hidden", FOCUS)}>
              {contentsLabel}
              <span className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                {sections.length}
                <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3 transition-transform group-open/details:rotate-180 motion-reduce:transition-none">
                  <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </summary>
            <div className="px-1 pb-2">{contents}</div>
          </details>
          <div className="sticky hidden @min-[36rem]:block" style={{ top: stickyTop }}>
            <p aria-hidden="true" className="px-2 pb-2 font-mono text-[10.5px] tracking-[0.12em] text-muted-foreground uppercase">
              {contentsLabel}
            </p>
            {contents}
          </div>
        </nav>

        <div className="grid max-w-[44rem] gap-11">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} style={{ scrollMarginTop: stickyTop }}>
              <h2 id={`${s.id}-h`} className="group/h flex items-baseline gap-3 text-[19px] leading-tight font-semibold tracking-[-0.02em]">
                <span className="font-mono text-[12px] font-normal text-primary tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span>{s.title}</span>
                <a
                  href={`#${s.id}`}
                  aria-label={anchorLabel(s.title)}
                  className={cn(
                    "ml-auto rounded px-1 font-mono text-[12px] font-normal text-[var(--faint,var(--muted-foreground))] opacity-0 transition-opacity group-hover/h:opacity-100 hover:text-foreground focus-visible:opacity-100 motion-reduce:transition-none",
                    FOCUS,
                  )}
                >
                  #
                </a>
              </h2>
              <div className="mt-3 grid gap-3 text-[15px] leading-[1.75] text-muted-foreground [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:grid [&_ul]:list-[square] [&_ul]:gap-1.5 [&_ul]:pl-5 [&_ul]:marker:text-[var(--faint,var(--muted-foreground))]">
                {s.body}
              </div>
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
