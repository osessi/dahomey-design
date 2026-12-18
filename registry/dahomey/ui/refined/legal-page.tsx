"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { shortDate, type Locale } from "@/components/dahomey/refined/refined-screens-core";
import { FOCUS, Mark } from "@/components/dahomey/refined/refined-ui";

export type LegalSection = { id: string; title: string; content: React.ReactNode };

const TEXT = {
  fr: { updated: "Mis à jour le", contents: "Sommaire", print: "Imprimer", copy: "Copier le lien de la section", copied: "Lien copié", top: "Haut de page", reading: (n: number) => `${n} min de lecture` },
  en: { updated: "Last updated", contents: "Contents", print: "Print", copy: "Copy the section's link", copied: "Link copied", top: "Back to top", reading: (n: number) => `${n} min read` },
};

/** Reading time in whole minutes (at least one), at about 220 words a minute. */
export function readingTime(words: number): number {
  return Math.max(1, Math.round(words / 220));
}
/** The same, under the name the earlier version exported. */
export const readingMinutes = readingTime;

function countWords(node: React.ReactNode): number {
  if (node == null || typeof node === "boolean") return 0;
  if (typeof node === "string" || typeof node === "number") return String(node).split(/\s+/).filter(Boolean).length;
  if (Array.isArray(node)) return node.reduce<number>((n, c) => n + countWords(c), 0);
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return countWords(node.props.children);
  return 0;
}

/** The nearest ancestor that scrolls, or null for the window. */
function scrollParent(el: HTMLElement | null): HTMLElement | null {
  for (let p = el?.parentElement ?? null; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if ((o === "auto" || o === "scroll") && p.scrollHeight > p.clientHeight) return p;
  }
  return null;
}

/**
 * The frame of a legal page (terms, privacy, legal notice): a readable measure, the date the text
 * last changed, numbered sections, and a contents list that follows the reading. The list sits
 * beside the text when there is room and folds above it when there is not. Each heading carries
 * a link to itself. Prints clean: no contents, no buttons.
 */
export function LegalPage({
  title,
  updatedAt,
  intro,
  sections,
  readingMinutes,
  printable = true,
  updateHash = true,
  stickyTop = 16,
  locale = "fr",
  className,
}: {
  title: string;
  /** When the text last changed (ISO date). */
  updatedAt: string;
  intro?: React.ReactNode;
  sections: LegalSection[];
  /** Reading time shown under the title; counted from the text when left out. */
  readingMinutes?: number;
  printable?: boolean;
  /** Writes the section in the address bar when the contents list is used. */
  updateHash?: boolean;
  /** The room left above the sticky contents and the headings reached from it, in px (under a fixed header). */
  stickyTop?: number;
  locale?: Locale;
  className?: string;
}) {
  const t = TEXT[locale];
  const root = React.useRef<HTMLElement>(null);
  const [active, setActive] = React.useState(sections[0]?.id);
  const [copied, setCopied] = React.useState<string | null>(null);
  const minutes = React.useMemo(
    () => readingMinutes ?? readingTime(sections.reduce((n, s) => n + countWords(s.content) + countWords(s.title), countWords(intro))),
    [readingMinutes, sections, intro],
  );

  React.useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const heads = sections.map((s) => el.querySelector<HTMLElement>(`[data-legal-section="${CSS.escape(s.id)}"]`)).filter((x): x is HTMLElement => !!x);
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set((e.target as HTMLElement).dataset.legalSection!, e.isIntersecting);
        const first = sections.find((s) => seen.get(s.id));
        if (first) setActive(first.id);
      },
      { root: scrollParent(el), rootMargin: `-${stickyTop}px 0px -55% 0px`, threshold: 0 },
    );
    heads.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [sections, stickyTop]);

  const go = (id: string) => (e: React.MouseEvent) => {
    const target = root.current?.querySelector<HTMLElement>(`[data-legal-section="${CSS.escape(id)}"]`);
    if (!target) return;
    e.preventDefault();
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    target.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    setActive(id);
    if (updateHash) history.replaceState(null, "", `#${id}`);
  };

  const copy = async (id: string) => {
    const url = `${location.href.split("#")[0]}#${id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      /* clipboard blocked: the link still works by hand */
    }
    setCopied(id);
    window.setTimeout(() => setCopied((c) => (c === id ? null : c)), 1600);
  };

  const toc = (
    <ol className="grid gap-px">
      {sections.map((s, i) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            onClick={go(s.id)}
            aria-current={active === s.id ? "location" : undefined}
            className={cn(
              "group/toc grid grid-cols-[26px_minmax(0,1fr)] items-baseline rounded-md px-2 py-1.5 text-[13px] leading-snug text-muted-foreground transition-colors hover:text-foreground aria-[current=location]:text-foreground motion-reduce:transition-none",
              FOCUS,
            )}
          >
            <span className="font-mono text-[11px] tabular-nums text-[var(--faint,var(--muted-foreground))] group-aria-[current=location]/toc:text-primary">{String(i + 1).padStart(2, "0")}</span>
            <span>{s.title}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <article ref={root} className={cn("@container text-foreground", className)}>
      <div className="grid gap-x-8 gap-y-8 @[56rem]:gap-x-12 @[40rem]:grid-cols-[12rem_minmax(0,1fr)] @[56rem]:grid-cols-[14rem_minmax(0,1fr)]">
        <header className="grid gap-4 @[40rem]:col-start-2">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
            <span className="flex items-center gap-2">
              <Mark size={6} />
              {t.updated} <time dateTime={updatedAt}>{shortDate(updatedAt, locale)}</time>
            </span>
            <span>{t.reading(minutes)}</span>
          </p>
          <h1 className="max-w-[20ch] text-[clamp(2rem,5cqi,3rem)] leading-[1.05] font-semibold tracking-[-0.035em] text-balance">{title}</h1>
          {intro ? <div className="max-w-[44rem] text-[16.5px] leading-relaxed text-pretty text-muted-foreground">{intro}</div> : null}
          {printable ? (
            <div className="print:hidden">
              <button type="button" onClick={() => window.print()} className={cn("inline-flex h-8 items-center gap-2 rounded-md bg-[var(--surface-2,var(--muted))] px-3 text-[13px] text-muted-foreground hover:text-foreground", FOCUS)}>
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                  <path d="M4.5 6V2.5h7V6M4.5 11.5h-2v-5h11v5h-2M4.5 9.5h7v4h-7z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                </svg>
                {t.print}
              </button>
            </div>
          ) : null}
        </header>

        <nav aria-label={t.contents} className="print:hidden @[40rem]:col-start-1 @[40rem]:row-span-2 @[40rem]:row-start-1">
          <details open style={{ top: stickyTop }} className="group/details rounded-lg bg-[var(--surface-1,var(--card))] p-2 @[40rem]:sticky @[40rem]:bg-transparent @[40rem]:p-0">
            <summary className={cn("flex cursor-pointer list-none items-center justify-between rounded-md px-2 py-1.5 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase [&::-webkit-details-marker]:hidden", FOCUS)}>
              {t.contents}
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3 transition-transform group-open/details:rotate-180 motion-reduce:transition-none @[40rem]:hidden">
                <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </summary>
            <div className="mt-1">{toc}</div>
          </details>
        </nav>

        <div className="grid max-w-[44rem] gap-12 @[40rem]:col-start-2">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} data-legal-section={s.id} aria-labelledby={`${s.id}-h`} style={{ scrollMarginTop: stickyTop + 8 }} className="grid gap-3">
              <div className="group/h flex items-baseline gap-3 border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] pt-5">
                <span aria-hidden="true" className="font-mono text-[12px] text-primary tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2 id={`${s.id}-h`} tabIndex={-1} className="flex-1 text-[19px] font-semibold tracking-[-0.015em] outline-none">
                  {s.title}
                </h2>
                <button
                  type="button"
                  onClick={() => copy(s.id)}
                  aria-label={`${t.copy} « ${s.title} »`}
                  className={cn("grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground opacity-60 transition-opacity group-hover/h:opacity-100 hover:text-foreground focus-visible:opacity-100 print:hidden", FOCUS)}
                >
                  {copied === s.id ? (
                    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 text-primary">
                      <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                      <path d="M6.5 9.5l3-3M7 4.5l1-1a2.5 2.5 0 013.5 3.5l-1 1M9 11.5l-1 1A2.5 2.5 0 014.5 9l1-1" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                    </svg>
                  )}
                </button>
              </div>
              <div className="text-[15.5px] leading-[1.7] text-pretty text-[color-mix(in_srgb,var(--foreground)_86%,transparent)] [&_a]:underline [&_a]:underline-offset-2 [&_li]:ml-5 [&_li]:list-[square] [&_li]:pl-1 [&_li]:marker:text-primary [&_p+p]:mt-3 [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:mt-2 [&_ul]:grid [&_ul]:gap-1.5">
                {s.content}
              </div>
            </section>
          ))}
          <p role="status" className="sr-only">
            {copied ? t.copied : ""}
          </p>
        </div>
      </div>
    </article>
  );
}
