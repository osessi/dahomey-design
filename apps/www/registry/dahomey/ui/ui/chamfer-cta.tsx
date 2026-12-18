"use client";

import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

const CUT = "polygon(0 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%)";

/** The arrow of the chamfered call to action. */
export function ChamferArrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" aria-hidden="true" focusable="false" className={className}>
      <path d="M1 7h11M7.5 2.5 12 7l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

type CtaProps = {
  children: ReactNode;
  /** `ink`: foreground colour that fills with the primary on hover. `accent`: the reverse. */
  tone?: "ink" | "accent";
  size?: "sm" | "md";
  className?: string;
};

/**
 * A link (or a button without `href`) with its bottom-right corner cut: uppercase label,
 * a fill that wipes in from the left on hover and focus, an arrow that slides in.
 */
export function ChamferCta({
  children,
  tone = "ink",
  size = "md",
  className,
  ...props
}: CtaProps & (({ href: string } & Omit<ComponentPropsWithoutRef<"a">, "children">) | ({ href?: undefined } & Omit<ComponentPropsWithoutRef<"button">, "children">))) {
  const classes = cn(
    "group/cta relative isolate inline-flex items-center justify-center gap-2.5 overflow-hidden font-semibold tracking-[0.04em] whitespace-nowrap uppercase no-underline outline-none transition-[transform,color] duration-[350ms] active:translate-y-px motion-reduce:transition-none",
    "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
    size === "sm" ? "h-10 pr-4 pl-[18px] text-xs" : "h-[52px] pr-[26px] pl-7 text-[13.5px]",
    tone === "accent"
      ? "bg-primary text-primary-foreground hover:text-background focus-visible:text-background"
      : "bg-foreground text-background hover:text-primary-foreground focus-visible:text-primary-foreground",
    className,
  );
  const inner = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 -z-10 origin-left scale-x-0 transition-transform duration-[550ms] ease-[cubic-bezier(0.7,0,0.2,1)] group-hover/cta:scale-x-100 group-focus-visible/cta:scale-x-100 motion-reduce:transition-none",
          tone === "accent" ? "bg-foreground" : "bg-primary",
        )}
      />
      <span className="relative">{children}</span>
      <ChamferArrow className="relative -mr-3.5 size-3.5 flex-none -translate-x-2.5 opacity-0 transition-[opacity,transform,margin] duration-[450ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover/cta:mr-0 group-hover/cta:translate-x-0 group-hover/cta:opacity-100 group-focus-visible/cta:mr-0 group-focus-visible/cta:translate-x-0 group-focus-visible/cta:opacity-100 motion-reduce:transition-none" />
    </>
  );
  if (props.href !== undefined) {
    return (
      <a {...(props as ComponentPropsWithoutRef<"a">)} className={classes} style={{ clipPath: CUT }}>
        {inner}
      </a>
    );
  }
  const { type = "button", ...rest } = props as ComponentPropsWithoutRef<"button">;
  return (
    <button {...rest} type={type} className={classes} style={{ clipPath: CUT }}>
      {inner}
    </button>
  );
}

/** A quiet text link: on hover it shifts right, a diamond appears in front and an underline draws in. */
export function ChamferLink({ className, children, ...props }: ComponentPropsWithoutRef<"a">) {
  return (
    <a
      {...props}
      className={cn(
        "group/link relative inline-flex items-center text-muted-foreground no-underline transition-[color,transform] duration-[350ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] outline-none hover:translate-x-3 hover:text-foreground focus-visible:translate-x-3 focus-visible:text-foreground motion-reduce:transition-none",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute top-1/2 -left-3 -mt-[2.5px] size-[5px] rotate-45 scale-0 bg-primary transition-transform duration-300 group-hover/link:scale-100 group-focus-visible/link:scale-100 motion-reduce:transition-none"
      />
      {children}
      <span
        aria-hidden="true"
        className="absolute right-0 -bottom-0.5 left-0 h-px origin-right scale-x-0 bg-current transition-transform duration-[400ms] ease-[cubic-bezier(0.7,0,0.2,1)] group-hover/link:origin-left group-hover/link:scale-x-100 group-focus-visible/link:origin-left group-focus-visible/link:scale-x-100 motion-reduce:transition-none"
      />
    </a>
  );
}
