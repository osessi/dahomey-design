"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { readingMinutes } from "@/components/dahomey/refined/kit-core";
import { scrollRatio } from "@/components/dahomey/refined/refined-core";
import { ArrowRight, FOCUS, Initials, Mark, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type Article = {
  slug: string;
  href: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  /** ISO date. */
  date: string;
  /** Minutes; computed from `body` or the excerpt when absent. */
  minutes?: number;
  image?: { src: string; alt: string };
  /** Plain text of the article, only to count its reading time. */
  body?: string;
};

const TEXT = {
  fr: { all: "Tout", min: "min de lecture", read: "Lire l'article", empty: "Aucun article dans cette rubrique.", contents: "Sommaire", progress: "Progression de lecture", filter: "Rubriques" },
  en: { all: "All", min: "min read", read: "Read the article", empty: "No article in this section yet.", contents: "Contents", progress: "Reading progress", filter: "Sections" },
};

const dateLabel = (iso: string, locale: "fr" | "en") => new Date(iso).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
const minutesOf = (a: Article) => a.minutes ?? readingMinutes(a.body ?? a.excerpt);

/**
 * An article in a list: `feature` (image on top, large title, excerpt) or `row` (a compact line
 * with a thumbnail). The whole card is one link, named by the title; the image is decorative
 * unless the article has none.
 */
export function ArticleCard({ article, variant = "feature", locale = "fr", className }: { article: Article; variant?: "feature" | "row"; locale?: "fr" | "en"; className?: string }) {
  const t = TEXT[locale];
  const meta = (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground uppercase">
      <span className="text-foreground">{article.category}</span>
      <span className="flex items-center gap-2 whitespace-nowrap">
        <Mark size={4} outline />
        <time dateTime={article.date}>{new Date(article.date).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "short" })}</time>
        <Mark size={4} outline />
        <span>{minutesOf(article)} min</span>
      </span>
    </p>
  );
  if (variant === "row")
    return (
      <a
        href={article.href}
        className={cn(
          "group grid grid-cols-[96px_minmax(0,1fr)] items-start gap-4 rounded-lg p-2 transition-colors hover:bg-[var(--surface-2,var(--muted))] motion-reduce:transition-none sm:grid-cols-[132px_minmax(0,1fr)]",
          FOCUS,
          className,
        )}
      >
        {article.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={article.image.src} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-md object-cover" />
        ) : (
          <span aria-hidden="true" className="aspect-[4/3] w-full rounded-md bg-[var(--surface-2,var(--muted))]" />
        )}
        <span className="grid min-w-0 gap-1.5">
          {meta}
          <span className="text-[15px] leading-snug font-semibold tracking-[-0.01em] text-pretty group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{article.title}</span>
          <span className="line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">{article.excerpt}</span>
        </span>
      </a>
    );
  return (
    <a href={article.href} className={cn("group grid content-start gap-3 rounded-xl", FOCUS, className)}>
      {article.image ? (
        <span className="relative block overflow-hidden rounded-xl bg-[var(--surface-2,var(--muted))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_8%,transparent)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.image.src}
            alt=""
            loading="lazy"
            className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.025] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </span>
      ) : null}
      {meta}
      <span className="text-[19px] leading-[1.25] font-semibold tracking-[-0.02em] text-pretty">{article.title}</span>
      <span className="line-clamp-3 text-[14px] leading-relaxed text-muted-foreground">{article.excerpt}</span>
      <span className="mt-0.5 flex items-center gap-2.5 text-[12.5px]">
        <Initials name={article.author} size={22} />
        <span className="flex-1 truncate text-muted-foreground">{article.author}</span>
        <span className="flex items-center gap-1.5 font-medium text-foreground">
          {t.read}
          <ArrowRight className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </span>
      </span>
    </a>
  );
}

/**
 * A blog index: a row of section filters (toggle buttons), the newest article large, the next
 * two beside it, the rest as compact rows. Filtering keeps the same layout; an empty section
 * says so.
 */
export function BlogIndex({ articles, title, intro, locale = "fr", className }: { articles: Article[]; title?: string; intro?: string; locale?: "fr" | "en"; className?: string }) {
  const t = TEXT[locale];
  const categories = React.useMemo(() => [...new Set(articles.map((a) => a.category))], [articles]);
  const [filter, setFilter] = React.useState<string | null>(null);
  const shown = [...articles].filter((a) => !filter || a.category === filter).sort((a, b) => b.date.localeCompare(a.date));
  const [lead, ...others] = shown;
  const side = others.slice(0, 2);
  const rest = others.slice(2);

  return (
    <div className={cn("@container grid gap-7 text-foreground", className)}>
      {title || intro ? (
        <header className="grid max-w-[640px] gap-2">
          {title ? <h2 className="text-[28px] leading-tight font-semibold tracking-[-0.03em]">{title}</h2> : null}
          {intro ? <p className="text-[15px] leading-relaxed text-muted-foreground">{intro}</p> : null}
        </header>
      ) : null}
      <div role="group" aria-label={t.filter} className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {[null, ...categories].map((c) => (
          <button
            key={c ?? "all"}
            type="button"
            aria-pressed={filter === c}
            onClick={() => setFilter(c)}
            className={cn(
              "h-8 shrink-0 rounded-full px-3.5 text-[13px] transition-colors motion-reduce:transition-none",
              filter === c ? "bg-foreground font-medium text-background" : "text-muted-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] hover:text-foreground",
              FOCUS,
            )}
          >
            {c ?? t.all}
            <span className="ml-1.5 font-mono text-[10.5px] opacity-70">{c ? articles.filter((a) => a.category === c).length : articles.length}</span>
          </button>
        ))}
      </div>
      {!lead ? (
        <p className="py-10 text-center text-[14px] text-muted-foreground">{t.empty}</p>
      ) : (
        <>
          <div className="grid gap-8 @2xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <ArticleCard article={lead} locale={locale} />
            {side.length ? (
              <ul className="grid grid-cols-[minmax(0,1fr)] content-start gap-6 @2xl:border-l @2xl:border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] @2xl:pl-8">
                {side.map((a) => (
                  <li key={a.slug}>
                    <ArticleCard article={{ ...a, image: undefined }} locale={locale} />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {rest.length ? (
            <ul className="grid gap-1 border-t border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] pt-4 @xl:grid-cols-2">
              {rest.map((a) => (
                <li key={a.slug}>
                  <ArticleCard article={a} variant="row" locale={locale} />
                </li>
              ))}
            </ul>
          ) : null}
        </>
      )}
    </div>
  );
}

/** A pull quote: large, between two hairlines, with who said it. */
export function PullQuote({ children, cite }: { children: React.ReactNode; cite?: string }) {
  return (
    <figure className="my-8 border-y border-[color-mix(in_srgb,var(--foreground)_12%,transparent)] py-6">
      <blockquote className="text-[21px] leading-[1.4] font-medium tracking-[-0.015em] text-pretty">
        <span aria-hidden="true" className="mr-1 font-mono text-primary">
          «
        </span>
        {children}
        <span aria-hidden="true" className="ml-1 font-mono text-primary">
          »
        </span>
      </blockquote>
      {cite ? <figcaption className="mt-3 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">{cite}</figcaption> : null}
    </figure>
  );
}

/** A figure: an image and its numbered caption. */
export function ArticleFigure({ src, alt, caption, credit }: { src: string; alt: string; caption?: string; credit?: string }) {
  return (
    <figure className="my-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" className="w-full rounded-xl object-cover" />
      {caption || credit ? (
        <figcaption className="mt-2.5 flex gap-3 text-[12.5px] leading-relaxed text-muted-foreground">
          <Mark size={5} className="mt-[7px]" />
          <span>
            {caption}
            {credit ? <span className="ml-1 font-mono text-[10.5px] tracking-[0.06em] uppercase"> · {credit}</span> : null}
          </span>
        </figcaption>
      ) : null}
    </figure>
  );
}

export type ArticleSection = { id: string; title: string; content: React.ReactNode };

/**
 * An article to read: its header (section, title, standfirst, author, date, reading time), a
 * reading bar, then the text in a readable measure beside a sticky contents list that follows
 * the section in view. `scroller` reads progress from a scrolling element instead of the window.
 */
export function ArticleReader({
  article,
  standfirst,
  sections,
  scroller,
  locale = "fr",
  className,
}: {
  article: Article;
  standfirst?: string;
  sections: ArticleSection[];
  scroller?: React.RefObject<HTMLElement | null>;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const reduced = useReducedMotionPref();
  const body = React.useRef<HTMLDivElement>(null);
  const [progress, setProgress] = React.useState(0);
  const [active, setActive] = React.useState(sections[0]?.id);

  React.useEffect(() => {
    const el = body.current;
    if (!el) return;
    const box = scroller?.current ?? null;
    const read = () => {
      const r = el.getBoundingClientRect();
      const top = box ? box.getBoundingClientRect().top : 0;
      const view = box ? box.clientHeight : window.innerHeight;
      // How far the reader is through the body: 0 when it starts at the top, 1 when its end reaches the bottom.
      setProgress(scrollRatio(top - r.top, r.height, view));
      let current = sections[0]?.id;
      for (const s of sections) {
        const h = document.getElementById(s.id);
        if (h && h.getBoundingClientRect().top - top < view * 0.35) current = s.id;
      }
      setActive(current);
    };
    read();
    const target: HTMLElement | Window = box ?? window;
    target.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      target.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [scroller, sections]);

  const jump = (id: string) => (e: React.MouseEvent) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    el.focus({ preventScroll: true });
  };

  return (
    <article className={cn("@container relative px-4 pb-10 text-foreground", className)}>
      <div
        className="sticky top-0 z-10 h-[2px] bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]"
        role="progressbar"
        aria-label={t.progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
      >
        <div className="h-full origin-left bg-primary" style={{ transform: `scaleX(${progress})` }} />
      </div>
      <header className="mx-auto grid max-w-[720px] gap-4 px-1 pt-8 pb-6">
        <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.1em] text-muted-foreground uppercase">
          <Mark size={6} />
          {article.category}
        </p>
        <h1 className="text-[32px] leading-[1.12] font-semibold tracking-[-0.035em] text-balance sm:text-[40px]">{article.title}</h1>
        {standfirst ? <p className="text-[17px] leading-relaxed text-muted-foreground text-pretty">{standfirst}</p> : null}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] pt-4 text-[13px]">
          <Initials name={article.author} size={26} />
          <span className="font-medium">{article.author}</span>
          <span className="font-mono text-[11px] text-muted-foreground uppercase">
            <time dateTime={article.date}>{dateLabel(article.date, locale)}</time> · {minutesOf(article)} {t.min}
          </span>
        </div>
      </header>
      {article.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={article.image.src} alt={article.image.alt} className="mx-auto aspect-[21/9] w-full max-w-[1040px] rounded-xl object-cover" />
      ) : null}
      <div className="mx-auto mt-10 grid max-w-[1040px] gap-10 @3xl:grid-cols-[180px_minmax(0,1fr)]">
        <nav aria-label={t.contents} className="hidden @3xl:block">
          <div className="sticky top-6">
            <p className="mb-2 font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">{t.contents}</p>
            <ol className="grid grid-cols-[minmax(0,1fr)] gap-px">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={jump(s.id)}
                    aria-current={active === s.id ? "location" : undefined}
                    className={cn(
                      "flex gap-2 rounded-md px-2 py-1.5 text-[12.5px] leading-snug text-muted-foreground hover:text-foreground aria-[current=location]:font-medium aria-[current=location]:text-foreground",
                      FOCUS,
                    )}
                  >
                    <span className="font-mono text-[10.5px] tabular-nums opacity-70">{String(i + 1).padStart(2, "0")}</span>
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>
        <div ref={body} className="max-w-[680px] min-w-0 text-[16px] leading-[1.75] [&_p]:my-4 [&_p]:text-pretty">
          {sections.map((s) => (
            <section key={s.id} aria-labelledby={s.id}>
              <h2 id={s.id} tabIndex={-1} className="mt-10 scroll-mt-6 text-[22px] leading-tight font-semibold tracking-[-0.02em] outline-none first:mt-0">
                {s.title}
              </h2>
              {s.content}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
