"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Isometric } from "@/components/dahomey/isometric/isometric";
import type { Figure } from "@/components/dahomey/isometric/types";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";

type Action = { label: string; href?: string; onClick?: () => void };

/**
 * An empty state drawn with a Dahomey isometric figure: the figure, a title that says what is
 * missing, one line that says what to do, and at most two actions. Stacked (figure above, for a
 * page or a panel) or side by side (figure left, for a table or a list), and compact for a
 * card. The figure is decorative here; the title carries the meaning. Above the figure, the
 * hint of the next step can sit as a keycap: « N » for a new item.
 */
export function EmptyState({
  figure,
  title,
  description,
  primary,
  secondary,
  shortcut,
  layout = "stacked",
  size = "md",
  as: Heading = "h3",
  className,
}: {
  /** An isometric figure from the Dahomey collection (any `iso-*` item). */
  figure: Figure;
  title: string;
  description?: React.ReactNode;
  primary?: Action;
  secondary?: Action;
  /** A key that triggers the primary action elsewhere in your app, shown as a keycap. */
  shortcut?: string;
  layout?: "stacked" | "inline";
  size?: "sm" | "md";
  as?: "h2" | "h3" | "h4";
  className?: string;
}) {
  const inline = layout === "inline";
  return (
    <section data-layout={layout} className={cn("@container w-full rounded-xl px-5", inline ? "py-6" : "py-8", className)}>
      <div className={cn("grid", inline ? "items-center gap-x-8 gap-y-4 @[440px]:grid-cols-[minmax(0,200px)_minmax(0,1fr)]" : "justify-items-center gap-4 text-center")}>
        <div
          aria-hidden="true"
          className={cn("relative w-full", inline ? "max-w-[200px] justify-self-center @[440px]:justify-self-start" : size === "sm" ? "max-w-[180px]" : "max-w-[260px]")}
        >
          <Isometric figure={figure} variant="duotone" strokeWidth={1.2} className="h-auto w-full" />
          {/* A ground line under the figure, the floor of the scene. */}
          <span className="absolute inset-x-[12%] bottom-[6%] h-px bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)]" />
        </div>
        <div className={cn("grid max-w-[420px] gap-2", inline ? "justify-items-center text-center @[440px]:justify-items-start @[440px]:text-left" : "justify-items-center")}>
          <Heading className={cn("font-semibold tracking-[-0.02em] text-balance", size === "sm" ? "text-[15px]" : "text-[18px]")}>{title}</Heading>
          {description ? <p className={cn("text-pretty text-muted-foreground", size === "sm" ? "text-[13px]" : "text-[14px] leading-relaxed")}>{description}</p> : null}
          {primary || secondary ? (
            <div className={cn("mt-2 flex flex-wrap items-center justify-center gap-2", inline && "@[440px]:justify-start")}>
              {primary ? (
                <ActionLink action={primary} className="bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary),var(--foreground)_12%)]">
                  {primary.label}
                  {shortcut ? (
                    <kbd className="ml-1 grid h-5 min-w-5 place-items-center rounded-[4px] bg-[color-mix(in_srgb,var(--primary-foreground)_18%,transparent)] px-1 font-mono text-[10.5px] font-medium">
                      {shortcut}
                    </kbd>
                  ) : null}
                </ActionLink>
              ) : null}
              {secondary ? (
                <ActionLink action={secondary} className="text-foreground hover:bg-[var(--surface-2,var(--muted))]">
                  {secondary.label}
                </ActionLink>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function ActionLink({ action, className, children }: { action: Action; className: string; children: React.ReactNode }) {
  const cls = cn("inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[13.5px] font-medium transition-colors motion-reduce:transition-none", FOCUS, className);
  if (action.href)
    return (
      <a href={action.href} onClick={action.onClick} className={cls}>
        {children}
      </a>
    );
  return (
    <button type="button" onClick={action.onClick} className={cls}>
      {children}
    </button>
  );
}
