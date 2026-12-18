"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Diamond } from "@/components/dahomey/ui/diamond";
import { TypedEyebrow } from "@/components/dahomey/motion/typed-eyebrow";
import { RevealTitle } from "@/components/dahomey/motion/reveal-title";
import { useInView } from "@/components/dahomey/motion/use-in-view";

/* ---------- Chamfered frame with registration marks ---------- */

export function Frame({
  children,
  className,
  innerClassName,
  marks = true,
  style,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  marks?: boolean;
  style?: CSSProperties;
}) {
  return (
    <div className={cn("dd-frame", className)} style={style}>
      <div className={cn("dd-frame-cut", innerClassName)}>
        {children}
        <span aria-hidden="true" className="dd-frame-rim" />
      </div>
      {marks && (
        <>
          <span aria-hidden="true" className="dd-frame-mark" data-at="tr">
            <Diamond outline />
          </span>
          <span aria-hidden="true" className="dd-frame-mark" data-at="bl">
            <Diamond outline />
          </span>
        </>
      )}
    </div>
  );
}

/* ---------- Glow icon tile in the theme's colours ---------- */

export type Tone = "primary" | "brand2" | "brand3";
const TONES: Record<Tone, { a: string; b: string }> = {
  primary: { a: "var(--primary)", b: "color-mix(in srgb, var(--primary) 55%, var(--brand-2))" },
  brand2: { a: "var(--brand-2)", b: "color-mix(in srgb, var(--brand-2) 55%, var(--brand-3))" },
  brand3: { a: "var(--brand-3)", b: "color-mix(in srgb, var(--brand-3) 55%, var(--primary))" },
};

export function GlowTile({ tone, size = 44, idle, children, className }: { tone: Tone; size?: number; idle?: "breathe" | "orbit"; children: ReactNode; className?: string }) {
  const t = TONES[tone];
  return (
    <span
      aria-hidden="true"
      data-idle={idle}
      className={cn("dd-gi", className)}
      style={{ "--gi-a": t.a, "--gi-b": t.b, "--gi-size": `${size}px` } as CSSProperties}
    >
      <span className="dd-gi-glow" />
      <span className="dd-gi-rim" />
      <span className="dd-gi-glyph">{children}</span>
    </span>
  );
}

/* ---------- HUD figure: caption bar, status ping, dotted ground, corner ticks ---------- */

export function Figure({
  index,
  caption,
  status,
  children,
  className,
  bodyClassName,
  scan = false,
}: {
  index: number;
  caption: string;
  status: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  scan?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { visible } = useInView(ref, { threshold: 0.1 });
  const [h, setH] = useState(300);
  useEffect(() => {
    if (ref.current) setH(ref.current.offsetHeight);
  }, []);
  return (
    <div ref={ref} className={cn("dd-fig flex min-h-0 flex-col", className)}>
      {(["tl", "tr", "bl", "br"] as const).map((at) => (
        <span key={at} aria-hidden="true" className="dd-tick" data-at={at} />
      ))}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--tk-line)] bg-[color-mix(in_srgb,var(--surface-1)_80%,transparent)] px-3.5 py-2 font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground uppercase">
        <span className="truncate">
          Fig. {String(index).padStart(2, "0")} · {caption}
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          <span className="relative inline-flex size-1.5">
            {visible && <span className="dd-ping absolute inset-0 rounded-full bg-primary" />}
            <span className="relative size-1.5 rounded-full bg-primary" />
          </span>
          {status}
        </span>
      </div>
      <div className={cn("relative min-h-0 flex-1 overflow-hidden", bodyClassName)}>
        {scan && visible && <span aria-hidden="true" className="dd-scan" style={{ "--h": `${h}px` } as CSSProperties} />}
        {children}
      </div>
    </div>
  );
}

/* ---------- Section heading: typed eyebrow, revealed title, lead ---------- */

export function SectionHeading({
  id,
  eyebrow,
  title,
  accent,
  sub,
  align = "center",
}: {
  id: string;
  eyebrow: string | string[];
  title: string;
  accent: string;
  sub?: ReactNode;
  align?: "center" | "left";
}) {
  return (
    <div className={cn("flex flex-col gap-5", align === "center" ? "items-center text-center" : "items-start text-left")}>
      <TypedEyebrow phrases={Array.isArray(eyebrow) ? eyebrow : [eyebrow]} className="dd-eyebrow" />
      <RevealTitle
        id={id}
        lines={[title, accent]}
        className={cn("dd-title dd-title-2 text-[36px] leading-[1.06] text-foreground sm:text-[48px] lg:text-[58px]", align === "center" ? "max-w-[900px]" : "max-w-[640px]")}
      />
      {sub && <p className={cn("text-pretty text-[16px] leading-relaxed font-medium text-foreground/70 sm:text-[17px]", align === "center" ? "max-w-[600px]" : "max-w-[520px]")}>{sub}</p>}
    </div>
  );
}

/** A small mono label with the outlined diamond and a rule. */
export function RuleLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 border-b border-[var(--tk-rule)] pb-2 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase", className)}>
      <Diamond outline />
      {children}
    </div>
  );
}

/* ---------- Secondary button: a hairline box with corner ticks, a fill on hover, an arrow ---------- */

function ArrowGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" aria-hidden="true" focusable="false" className={className}>
      <path d="M1 7h11M7.5 2.5 12 7l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * The quiet button of the page: it must read as a button at rest (frame, tint, arrow), not as
 * text. `md` sits beside the main call to action, `sm` inside cards.
 */
export function OutlineButton({
  children,
  icon,
  size = "md",
  className,
  ...props
}: { children: ReactNode; icon?: ReactNode; size?: "sm" | "md"; className?: string } & (
  | ({ href: string } & Omit<React.ComponentPropsWithoutRef<"a">, "children">)
  | ({ href?: undefined } & Omit<React.ComponentPropsWithoutRef<"button">, "children">)
)) {
  const classes = cn(
    "dd-btn group/btn relative inline-flex cursor-pointer items-center gap-2.5 whitespace-nowrap font-medium tracking-[0.04em] uppercase no-underline outline-none",
    size === "sm" ? "h-10 px-4 text-[11.5px]" : "h-[52px] px-6 text-[13px]",
    className,
  );
  const inner = (
    <>
      {(["tl", "tr", "bl", "br"] as const).map((at) => (
        <span key={at} aria-hidden="true" className="dd-tick" data-at={at} />
      ))}
      {icon && <span className="grid size-4 place-items-center text-(--dd-ink) [&>svg]:size-4">{icon}</span>}
      <span className="relative">{children}</span>
      <ArrowGlyph className="size-3.5 flex-none transition-transform duration-300 group-hover/btn:translate-x-1 group-focus-visible/btn:translate-x-1 motion-reduce:transition-none" />
    </>
  );
  if (props.href !== undefined) {
    return (
      <a {...(props as React.ComponentPropsWithoutRef<"a">)} className={classes}>
        {inner}
      </a>
    );
  }
  const { type = "button", ...rest } = props as React.ComponentPropsWithoutRef<"button">;
  return (
    <button {...rest} type={type} className={classes}>
      {inner}
    </button>
  );
}

