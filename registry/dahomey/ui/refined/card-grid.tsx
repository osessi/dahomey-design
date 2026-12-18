"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ArrowRight, ArrowUpRight, FOCUS } from "@/components/dahomey/refined/refined-ui";

export type GridCard = {
  id: string;
  title: string;
  category: string;
  image: { src: string; alt: string };
  /** A short line under the title: « 2026 · Cotonou ». */
  meta?: string;
  description?: string;
  details?: { label: string; value: string }[];
  href?: string;
};

/** The cards a filter keeps, in their order (`null` keeps them all). */
export function filterCards<T extends { category: string }>(cards: T[], category: string | null): T[] {
  return category ? cards.filter((c) => c.category === category) : cards;
}

/**
 * A grid of picture cards with category filters, and a preview that opens over the page: the
 * picture large, the text, the details and a link, with previous and next. The filters are
 * toggle buttons; the preview is a modal dialog (Escape closes it, focus goes back to the card),
 * and the arrow keys move through the filtered cards inside it.
 */
export function CardGrid({
  cards,
  allLabel = "Tout",
  filterLabel = "Filtrer par catégorie",
  linkLabel = "Voir le projet",
  closeLabel = "Fermer",
  prevLabel = "Précédent",
  nextLabel = "Suivant",
  className,
}: {
  cards: GridCard[];
  allLabel?: string;
  filterLabel?: string;
  linkLabel?: string;
  closeLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
  className?: string;
}) {
  const categories = React.useMemo(() => [...new Set(cards.map((c) => c.category))], [cards]);
  const [category, setCategory] = React.useState<string | null>(null);
  const shown = filterCards(cards, category);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const dialog = React.useRef<HTMLDialogElement>(null);
  const opener = React.useRef<HTMLElement | null>(null);
  const titleId = React.useId();

  const index = shown.findIndex((c) => c.id === openId);
  const card = index >= 0 ? shown[index] : undefined;

  const open = (id: string, from: HTMLElement) => {
    opener.current = from;
    setOpenId(id);
    const d = dialog.current;
    if (d && !d.open) {
      if (typeof d.showModal === "function") d.showModal();
      else d.setAttribute("open", "");
    }
  };
  const close = () => {
    const d = dialog.current;
    if (d?.open) {
      if (typeof d.close === "function") d.close();
      else d.removeAttribute("open");
    }
  };
  const step = (by: number) => {
    if (!shown.length || index < 0) return;
    setOpenId(shown[(index + by + shown.length) % shown.length].id);
  };

  React.useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClose = () => {
      setOpenId(null);
      opener.current?.focus();
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  const chip = (value: string | null, label: string, count: number) => (
    <button
      key={label}
      type="button"
      aria-pressed={category === value}
      onClick={() => setCategory(value)}
      className={cn(
        "flex h-8 items-center gap-2 rounded-full px-3.5 text-[13px] text-muted-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)] transition-colors hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:shadow-none motion-reduce:transition-none",
        FOCUS,
      )}
    >
      {label}
      <span className="font-mono text-[10.5px] opacity-70">{count}</span>
    </button>
  );

  return (
    <div className={cn("@container w-full", className)}>
      <div role="group" aria-label={filterLabel} className="flex flex-wrap gap-2">
        {chip(null, allLabel, cards.length)}
        {categories.map((c) => chip(c, c, cards.filter((x) => x.category === c).length))}
      </div>

      <ul className="mt-5 grid gap-x-4 gap-y-7 @min-[30rem]:grid-cols-2 @min-[48rem]:grid-cols-3">
        {shown.map((c) => (
          <li key={c.id}>
            <button type="button" aria-haspopup="dialog" onClick={(e) => open(c.id, e.currentTarget)} className={cn("group/card grid w-full gap-3 rounded-xl text-left", FOCUS)}>
              <span className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-[var(--surface-2,var(--muted))]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={c.image.src}
                  alt={c.image.alt}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover/card:scale-[1.035] motion-reduce:transition-none"
                />
                <span className="absolute top-3 left-3 rounded-full bg-background/90 px-2.5 py-1 font-mono text-[10px] tracking-[0.08em] text-foreground uppercase">{c.category}</span>
              </span>
              <span className="flex items-start justify-between gap-3 px-0.5">
                <span className="min-w-0">
                  <span className="block text-[15px] leading-snug font-semibold tracking-[-0.01em]">{c.title}</span>
                  {c.meta ? <span className="mt-0.5 block font-mono text-[11px] text-muted-foreground">{c.meta}</span> : null}
                </span>
                <span
                  aria-hidden="true"
                  className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] transition-colors group-hover/card:bg-foreground group-hover/card:text-background motion-reduce:transition-none"
                >
                  <ArrowUpRight />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          else if (e.key === "ArrowLeft") step(-1);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="m-auto w-[min(920px,calc(100vw-24px))] max-w-none overflow-hidden rounded-2xl bg-[var(--surface-1,var(--card))] p-0 text-foreground opacity-0 transition-[opacity,translate,display,overlay] transition-discrete duration-300 backdrop:bg-black/55 open:translate-y-0 open:opacity-100 motion-reduce:transition-none starting:open:translate-y-3 starting:open:opacity-0"
      >
        {card ? (
          <div className="grid max-h-[calc(100dvh-48px)] overflow-y-auto md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div className="relative aspect-[4/3] bg-[var(--surface-2,var(--muted))] md:aspect-auto md:min-h-[440px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={card.id} src={card.image.src} alt={card.image.alt} className="absolute inset-0 size-full object-cover" />
            </div>
            <div className="grid content-start gap-4 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">
                  {card.category} · {String(index + 1).padStart(2, "0")}/{String(shown.length).padStart(2, "0")}
                </p>
                <button type="button" onClick={close} aria-label={closeLabel} className={cn("grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground", FOCUS)}>
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                    <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
              <div>
                <h2 id={titleId} className="text-[22px] leading-tight font-semibold tracking-[-0.02em]">
                  {card.title}
                </h2>
                {card.meta ? <p className="mt-1 font-mono text-[11.5px] text-muted-foreground">{card.meta}</p> : null}
              </div>
              {card.description ? <p className="text-[14px] leading-relaxed text-muted-foreground">{card.description}</p> : null}
              {card.details?.length ? (
                <dl className="grid border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)]">
                  {card.details.map((d) => (
                    <div key={d.label} className="flex justify-between gap-4 border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] py-2 text-[13px]">
                      <dt className="text-muted-foreground">{d.label}</dt>
                      <dd className="text-right font-medium">{d.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              <div className="mt-1 flex flex-wrap items-center gap-2">
                {card.href ? (
                  <a href={card.href} className={cn("inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3.5 text-[13px] font-medium text-primary-foreground hover:opacity-90", FOCUS)}>
                    {linkLabel}
                    <ArrowRight />
                  </a>
                ) : null}
                <span className="ml-auto flex gap-1">
                  <button type="button" onClick={() => step(-1)} aria-label={prevLabel} className={cn("grid size-9 place-items-center rounded-lg bg-[var(--surface-2,var(--muted))] text-muted-foreground hover:text-foreground", FOCUS)}>
                    <ArrowRight className="rotate-180" />
                  </button>
                  <button type="button" onClick={() => step(1)} aria-label={nextLabel} className={cn("grid size-9 place-items-center rounded-lg bg-[var(--surface-2,var(--muted))] text-muted-foreground hover:text-foreground", FOCUS)}>
                    <ArrowRight />
                  </button>
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
