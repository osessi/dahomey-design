"use client";

/**
 * Content Section, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type ContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "image"; src: string; alt: string; caption?: string }
  | { type: "quote"; text: string; author?: string; role?: string }
  | { type: "list"; items: string[] }
  | { type: "stats"; items: { value: string; label: string }[] };

export interface ContentChapter {
  id: string;
  title: string;
  blocks: ContentBlock[];
}

export interface ContentSectionProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  chapters?: ContentChapter[];
  /** Sticky side column with a reading progress bar and links to each chapter. */
  toc?: boolean;
  /** A primary action under the side column, e.g. a sign-up link. Pass null to hide it. */
  action?: { label: string; href: string } | null;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", body: "color-mix(in srgb, var(--foreground) 72%, transparent)", muted: "color-mix(in srgb, var(--foreground) 55%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", card: "var(--surface-1)", track: "color-mix(in srgb, var(--foreground) 10%, transparent)", on: "var(--foreground)", onText: "var(--background)", ok: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", body: "color-mix(in srgb, var(--foreground) 75%, transparent)", muted: "color-mix(in srgb, var(--foreground) 55%, transparent)", faint: "color-mix(in srgb, var(--foreground) 38%, transparent)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", card: "var(--surface-1)", track: "color-mix(in srgb, var(--foreground) 10%, transparent)", on: "var(--foreground)", onText: "var(--background)", ok: "var(--brand-3)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
};

const DEFAULT_CHAPTERS: ContentChapter[] = [
  {
    id: "problem",
    title: "The problem with status meetings",
    blocks: [
      { type: "paragraph", text: "Every Monday, forty people spent an hour telling each other what was already written somewhere. Nobody disagreed that the meeting was too long. Everybody disagreed about what to cut." },
      { type: "paragraph", text: "We measured it for a month. The average person spoke for ninety seconds and listened for fifty-eight minutes. Most of what they heard did not affect their week." },
      { type: "stats", items: [{ value: "58 min", label: "spent listening, per person" }, { value: "40", label: "people in the room" }, { value: "6%", label: "of updates needed a decision" }] },
    ],
  },
  {
    id: "change",
    title: "What we changed",
    blocks: [
      { type: "paragraph", text: "We replaced the meeting with a written update that takes two minutes to fill in and two minutes to read. Three questions, always the same, posted by Monday at ten." },
      { type: "list", items: ["What shipped last week, with links", "What ships this week, and who owns it", "What is blocked, and what you need from whom"] },
      { type: "image", src: "/demo-media/photos/abomey-bougainvillier.webp", alt: "A calm studio with a long table and a staircase.", caption: "Monday mornings got a lot quieter." },
    ],
  },
  {
    id: "results",
    title: "What happened next",
    blocks: [
      { type: "paragraph", text: "The first two weeks were awkward. Updates were too long, then too short. By week four they had settled at about five lines, and the blocked section had become the most-read part." },
      { type: "quote", text: "I used to dread Mondays. Now I read the updates with my coffee and I know exactly where to help.", author: "Gildas Tchibozo", role: "Head of Product" },
      { type: "paragraph", text: "We kept one meeting: thirty minutes on Thursday, only for the items marked blocked. Most weeks it ends in fifteen." },
    ],
  },
];

function Block({ b, p, reduce }: { b: ContentBlock; p: (typeof PALETTES)["dark"]; reduce: boolean }) {
  const rise = reduce ? {} : { initial: { opacity: 0, y: 16 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.4 }, transition: { duration: 0.5, ease: [0.2, 0.7, 0.2, 1] as const } };
  if (b.type === "paragraph")
    return (
      <motion.p {...rise} className="m-0 text-[17px] leading-[1.75]" style={{ color: p.body }}>
        {b.text}
      </motion.p>
    );
  if (b.type === "list")
    return (
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {b.items.map((it, i) => (
          <motion.li key={it} initial={reduce ? false : { opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: reduce ? 0 : i * 0.08 }} className="flex gap-3 text-[16.5px] leading-[1.6]" style={{ color: p.text }}>
            <span className="mt-[3px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums" style={{ background: p.on, color: p.onText }} aria-hidden="true">
              {i + 1}
            </span>
            {it}
          </motion.li>
        ))}
      </ul>
    );
  if (b.type === "image")
    return (
      <motion.figure {...rise} className="m-0">
        <div className="overflow-hidden rounded-xl" style={{ background: p.card }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.src} alt={b.alt} loading="lazy" className="block aspect-[16/9] w-full object-cover" />
        </div>
        {b.caption && (
          <figcaption className="mt-3 text-[13.5px]" style={{ color: p.faint }}>
            {b.caption}
          </figcaption>
        )}
      </motion.figure>
    );
  if (b.type === "quote")
    return (
      <motion.figure {...rise} className="m-0 border-l-2 py-1 pl-6" style={{ borderColor: p.on }}>
        <blockquote className="m-0">
          <p className="m-0 text-[22px] leading-[1.45] font-medium tracking-[-0.01em]" style={{ color: p.text }}>
            “{b.text}”
          </p>
        </blockquote>
        {b.author && (
          <figcaption className="mt-3 text-[14px]" style={{ color: p.muted }}>
            {b.author}
            {b.role ? `, ${b.role}` : ""}
          </figcaption>
        )}
      </motion.figure>
    );
  return (
    <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border @[520px]:grid-cols-3" style={{ borderColor: p.border, background: p.border }}>
      {b.items.map((s, i) => (
        <motion.div key={s.label} initial={reduce ? false : { opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: reduce ? 0 : i * 0.1 }} className="p-5" style={{ background: p.card }}>
          <p className="m-0 text-[30px] leading-none font-semibold tracking-[-0.03em] tabular-nums" style={{ color: p.text }}>
            {s.value}
          </p>
          <p className="m-0 mt-2 text-[13px]" style={{ color: p.muted }}>
            {s.label}
          </p>
        </motion.div>
      ))}
    </div>
  );
}

export function ContentSection({
  eyebrow = "Case study",
  title = "How one team replaced its Monday meeting",
  description = "A short story about writing things down, told in three parts.",
  chapters = DEFAULT_CHAPTERS,
  toc = true,
  action = { label: "Get the update template", href: "#" },
  theme: themeProp,
  className,
}: ContentSectionProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const raw = useMotionValue(0);
  const progress = useSpring(raw, { stiffness: 140, damping: 30 });
  const [active, setActive] = React.useState(chapters[0]?.id ?? "");
  const lock = React.useRef(0);

  React.useEffect(() => {
    // Measured from positions, and listening to every scroll in the page (capture phase), so it
    // works inside any scrolling container, not only the window.
    const onScroll = () => {
      const body = bodyRef.current?.getBoundingClientRect();
      if (body) raw.set(Math.min(1, Math.max(0, (window.innerHeight * 0.3 - body.top) / Math.max(1, body.height - window.innerHeight * 0.4))));
      if (Date.now() < lock.current) return;
      const line = window.innerHeight * 0.35;
      let cur = chapters[0]?.id ?? "";
      for (const c of chapters) {
        const el = document.getElementById(c.id);
        if (el && el.getBoundingClientRect().top < line) cur = c.id;
      }
      setActive(cur);
    };
    onScroll();
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll);
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
    };
  }, [chapters, raw]);

  const words = chapters.reduce((t, c) => t + c.blocks.reduce((n, b) => n + (b.type === "paragraph" || b.type === "quote" ? b.text.split(/\s+/).length : b.type === "list" ? b.items.join(" ").split(/\s+/).length : 0), 0), 0);
  const minutes = Math.max(1, Math.round(words / 220));
  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.bg } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className={cn("mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 py-20 @[640px]:py-24", toc && "@[900px]:grid-cols-[300px_1fr] @[900px]:gap-16")}>
        <aside className={cn(toc && "@[900px]:sticky @[900px]:top-8 @[900px]:self-start")}>
          {eyebrow && <p className="m-0 text-[13px] font-medium tracking-[0.12em] uppercase" style={{ color: p.faint }}>{eyebrow}</p>}
          <h2 className="mt-3 mb-0 text-[30px] leading-[1.12] font-semibold tracking-[-0.03em] @[640px]:text-[38px]">{title}</h2>
          {description && <p className="mt-4 mb-0 text-[15.5px] leading-[1.6]" style={{ color: p.muted }}>{description}</p>}
          <p className="m-0 mt-4 text-[13px] tabular-nums" style={{ color: p.faint }}>
            {minutes} min read · {chapters.length} parts
          </p>
          {toc && chapters.length > 1 && (
            <nav aria-label="Contents" className="mt-8 hidden @[900px]:block">
              <div className="h-1 overflow-hidden rounded-full" style={{ background: p.track }} aria-hidden="true">
                <motion.div className="h-full origin-left rounded-full" style={{ background: p.on, scaleX: reduce ? raw : progress }} />
              </div>
              <ol className="m-0 mt-5 flex list-none flex-col gap-1 p-0">
                {chapters.map((c, i) => {
                  const on = active === c.id;
                  return (
                    <li key={c.id}>
                      <a
                        href={`#${c.id}`}
                        aria-current={on ? "location" : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          setActive(c.id);
                          lock.current = Date.now() + 900;
                          document.getElementById(c.id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
                        }}
                        className={cn("flex items-baseline gap-3 rounded-md py-1.5 text-[14px] no-underline transition-colors", focus)}
                        style={{ color: on ? p.text : p.faint, ...ring }}
                      >
                        <span className="w-5 shrink-0 text-[12px] tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                        <span>{c.title}</span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}
          {action && (
            <a href={action.href} className={cn("mt-8 inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-medium no-underline transition-opacity hover:opacity-90", focus)} style={{ background: p.on, color: p.onText, ...ring }}>
              {action.label}
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </a>
          )}
        </aside>

        <div ref={bodyRef} className="flex min-w-0 flex-col gap-14">
          {chapters.map((c, i) => (
            <article key={c.id} id={c.id} aria-labelledby={`${c.id}-t`} className="scroll-mt-8">
              <p className="m-0 text-[12.5px] font-medium tracking-[0.1em] uppercase tabular-nums" style={{ color: p.faint }}>
                Part {i + 1}
              </p>
              <h3 id={`${c.id}-t`} className="mt-2 mb-6 text-[24px] leading-[1.25] font-semibold tracking-[-0.02em] @[640px]:text-[28px]">
                {c.title}
              </h3>
              <div className="flex flex-col gap-6">
                {c.blocks.map((b, j) => (
                  <Block key={j} b={b} p={p} reduce={reduce} />
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ContentSection;
