"use client";

/**
 * Social posts · Link preview, from GetUrUI (https://geturui.com).
 * Copyright (c) 2026 geturui.com. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, Globe, Heart, Link2, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LinkPreview {
  url: string;
  domain: string;
  title: string;
  description: string;
  /** Short label drawn on the preview image. */
  kicker?: string;
}

export interface LinkPreviewPostProps {
  author?: string;
  role?: string;
  time?: string;
  /** Always-visible opening of the post. */
  text?: string;
  /** Revealed by "Show more". */
  more?: string;
  link?: LinkPreview;
  likes?: number;
  comments?: number;
  onLikeChange?: (liked: boolean) => void;
  className?: string;
}

const DEFAULT_LINK: LinkPreview = {
  url: "https://lagune.example/journal/motion-budget",
  domain: "lagune.example",
  title: "A motion budget for product teams",
  description: "How to decide what moves, for how long, and what stays still. With a one-page worksheet.",
  kicker: "Journal",
};

/** Post with an expandable body and a rich link preview whose drawn image drifts on hover, plus like and copy-link actions. */
export function LinkPreviewPost({
  author = "Pélagie Noudéhou",
  role = "Head of design, Kétou",
  time = "3h",
  text = "We gave every squad a motion budget this quarter: three signature moments per flow, everything else under 200ms.",
  more = "The result was calmer screens and faster reviews. Nobody argued about easing curves anymore because the budget made the trade-offs visible. Write-up below, worksheet included.",
  link = DEFAULT_LINK,
  likes = 94,
  comments = 12,
  onLikeChange,
  className,
}: LinkPreviewPostProps) {
  const reduce = useReducedMotion() ?? false;
  const [expanded, setExpanded] = React.useState(false);
  const [liked, setLiked] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const moreId = React.useId();

  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copy() {
    try {
      await navigator.clipboard?.writeText(link.url);
    } catch {
      // Clipboard may be blocked; still confirm so the action feels finished.
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  }

  const action = "inline-flex h-8 items-center gap-1.5 rounded-full px-2 text-[12.5px] outline-none transition-colors hover:bg-foreground/5 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  return (
    <article aria-label={`Post by ${author}`} className={cn("w-full max-w-[520px] rounded-xl border border-border bg-surface-2 p-4", className)}>
      <header className="flex items-center gap-3">
        <span aria-hidden className="grid size-10 place-items-center rounded-full bg-foreground font-sans text-[13px] font-semibold text-background">
          {author.split(" ").map((p) => p[0]).join("")}
        </span>
        <div className="min-w-0">
          <p className="text-[14px] font-semibold text-foreground">{author}</p>
          <p className="truncate text-[12.5px] text-muted-foreground">
            {role} · {time}
          </p>
        </div>
      </header>

      <div className="mt-3 text-[14px] leading-[1.55] text-foreground">
        <p>
          {text}
          {!expanded && more && (
            <>
              {" "}
              <button type="button" aria-expanded={false} aria-controls={moreId} onClick={() => setExpanded(true)} className="rounded-sm font-medium text-muted-foreground outline-none underline-offset-2 hover:text-foreground hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                Show more
              </button>
            </>
          )}
        </p>
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.p
              id={moreId}
              initial={{ height: 0, opacity: 0, filter: "blur(4px)" }}
              animate={{ height: "auto", opacity: 1, filter: "blur(0px)" }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 30 }}
              className="overflow-hidden"
            >
              <span className="block pt-2">{more}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <a
        href={link.url}
        target="_blank"
        rel="noreferrer"
        className="group mt-3 block overflow-hidden rounded-lg border border-border bg-surface-1 outline-none transition-colors hover:border-foreground/30 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <div aria-hidden className="relative h-36 overflow-hidden bg-background">
          <div className="absolute inset-0 transition-transform duration-700 ease-[linear(0,.06,.22_8%,.6_20%,.86_31%,1.01_43%,1.04_52%,1.02_64%,1)] group-hover:scale-[1.04]">
            <span className="absolute -right-6 -top-10 size-40 rounded-full border-[16px] border-foreground/[0.07]" />
            <span className="absolute bottom-5 right-10 h-14 w-24 rounded-md bg-foreground/10" />
            <span className="absolute bottom-11 right-24 size-9 rounded-full bg-primary transition-[translate] duration-700 ease-[linear(0,.009,.035_2.1%,.141,.281_6.7%,.723_12.9%,.938_16.7%,1.017,1.077,1.121,1.149_24.3%,1.159,1.163,1.161,1.154_29.9%,1.129_32.8%,1.051_39.6%,1.017_43.1%,.991,.977_51%,.974_53.8%,.975_57.1%,.997_69.8%,1.003_76.9%,1.004_83.8%,1)] group-hover:-translate-x-3 group-hover:-translate-y-1" />
          </div>
          <span className="absolute left-4 top-4 font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">{link.kicker}</span>
          <span className="absolute bottom-4 left-4 max-w-[55%] font-sans text-[19px] font-semibold leading-[1.1] tracking-[-0.4px] text-foreground">{link.title}</span>
        </div>
        <div className="flex items-start gap-3 px-3.5 py-3">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1 text-[11.5px] text-muted-foreground">
              <Globe aria-hidden className="size-3" />
              {link.domain}
            </p>
            <p className="mt-0.5 truncate text-[13.5px] font-semibold text-foreground">{link.title}</p>
            <p className="line-clamp-2 text-[12.5px] leading-[1.45] text-muted-foreground">{link.description}</p>
          </div>
          <ArrowUpRight aria-hidden className="mt-1 size-4 shrink-0 text-muted-foreground transition-[translate,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
        </div>
      </a>

      <div className="-mx-2 mt-2 flex items-center gap-1">
        <motion.button
          type="button"
          aria-pressed={liked}
          aria-label={liked ? "Unlike" : "Like"}
          onClick={() => {
            setLiked(!liked);
            onLikeChange?.(!liked);
          }}
          whileTap={reduce ? undefined : { scale: 0.85 }}
          className={cn(action, liked ? "font-semibold text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]" : "text-muted-foreground")}
        >
          <Heart aria-hidden className={cn("size-[18px]", liked && "fill-current")} />
          {likes + (liked ? 1 : 0)}
        </motion.button>
        <span className="inline-flex h-8 items-center gap-1.5 px-2 text-[12.5px] text-muted-foreground">
          <MessageCircle aria-hidden className="size-[18px]" />
          {comments}
          <span className="sr-only">comments</span>
        </span>
        <motion.button type="button" onClick={copy} whileTap={reduce ? undefined : { scale: 0.94 }} className={cn(action, "ml-auto text-muted-foreground hover:text-foreground")}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={String(copied)} initial={{ opacity: 0, filter: "blur(6px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(6px)" }} transition={{ duration: 0.18 }} className="inline-flex items-center gap-1.5">
              {copied ? <Check aria-hidden className="size-4 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]" strokeWidth={2.5} /> : <Link2 aria-hidden className="size-4" />}
              {copied ? "Link copied" : "Copy link"}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </article>
  );
}
