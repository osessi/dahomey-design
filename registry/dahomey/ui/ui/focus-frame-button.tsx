/*
 * Adapted from Tween UI « Focus Frame Button » (github.com/StaticMania/tween-ui).
 * MIT License. Copyright (c) 2026 StaticMania. The full notice is in THIRD_PARTY.md
 * of github.com/osessi/dahomey-design.
 */
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

const EXPO = "ease-[cubic-bezier(0.16,1,0.3,1)]";
const roll = cn(
  "block transition-transform duration-[600ms] group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none",
  EXPO,
);
const slide = cn(
  "size-4 flex-none -translate-x-full transition-transform duration-[600ms] group-hover:translate-x-0 group-focus-visible:translate-x-0 motion-reduce:transition-none",
  EXPO,
);
const rail = cn(
  "pointer-events-none absolute bg-foreground/30 transition-transform delay-200 duration-500 group-hover:delay-0 group-focus-visible:delay-0 motion-reduce:transition-none dark:bg-primary/45",
  EXPO,
);
const RAILS = [
  "top-0 left-0 h-px w-1/2 origin-left group-hover:scale-x-0 group-focus-visible:scale-x-0",
  "top-0 right-0 h-px w-1/2 origin-right group-hover:scale-x-0 group-focus-visible:scale-x-0",
  "bottom-0 left-0 h-px w-1/2 origin-left group-hover:scale-x-0 group-focus-visible:scale-x-0",
  "right-0 bottom-0 h-px w-1/2 origin-right group-hover:scale-x-0 group-focus-visible:scale-x-0",
  "top-0 left-0 h-1/2 w-px origin-top group-hover:scale-y-0 group-focus-visible:scale-y-0",
  "bottom-0 left-0 h-1/2 w-px origin-bottom group-hover:scale-y-0 group-focus-visible:scale-y-0",
  "top-0 right-0 h-1/2 w-px origin-top group-hover:scale-y-0 group-focus-visible:scale-y-0",
  "right-0 bottom-0 h-1/2 w-px origin-bottom group-hover:scale-y-0 group-focus-visible:scale-y-0",
];
const corner = cn(
  "pointer-events-none absolute size-2.5 border-foreground transition-transform duration-500 group-hover:delay-200 group-hover:duration-700 group-hover:ease-[cubic-bezier(0.34,1.56,0.64,1)] group-focus-visible:delay-200 group-focus-visible:duration-700 group-focus-visible:ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none dark:border-primary",
  EXPO,
);
const CORNERS = [
  "top-0 left-0 border-t-[1.5px] border-l-[1.5px] group-hover:translate-1 group-focus-visible:translate-1",
  "top-0 right-0 border-t-[1.5px] border-r-[1.5px] group-hover:-translate-x-1 group-hover:translate-y-1 group-focus-visible:-translate-x-1 group-focus-visible:translate-y-1",
  "bottom-0 left-0 border-b-[1.5px] border-l-[1.5px] group-hover:translate-x-1 group-hover:-translate-y-1 group-focus-visible:translate-x-1 group-focus-visible:-translate-y-1",
  "right-0 bottom-0 border-r-[1.5px] border-b-[1.5px] group-hover:-translate-1 group-focus-visible:-translate-1",
];

function ReturnArrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M3 3.5v4.57a4 4 0 0 0 4 4h10m-4.43-4.43L17 12.07l-4.43 4.43" />
    </svg>
  );
}

type Own = { children: string; className?: string };

/**
 * A button in a frame of eight hairline rails: on hover and focus the rails retract to the
 * corners, four corner brackets close in, the label rolls up and an arrow slides in. Pressing
 * shrinks it slightly. Pure CSS, still under prefers-reduced-motion. With `href`, a link.
 */
export function FocusFrameButton({
  children,
  className,
  ...props
}: Own & (({ href: string } & Omit<ComponentPropsWithoutRef<"a">, "children">) | ({ href?: undefined } & Omit<ComponentPropsWithoutRef<"button">, "children">))) {
  const classes = cn(
    "group relative inline-flex cursor-pointer p-1 text-sm font-medium tracking-wide whitespace-nowrap uppercase no-underline select-none outline-none disabled:pointer-events-none disabled:opacity-60",
    className,
  );
  const inner = (
    <>
      {RAILS.map((placement) => (
        <span key={placement} aria-hidden="true" className={cn(rail, placement)} />
      ))}
      {CORNERS.map((placement) => (
        <span key={placement} aria-hidden="true" className={cn(corner, placement)} />
      ))}
      <span className="relative flex h-11 items-center gap-2.5 overflow-hidden rounded-[2px] bg-primary px-5 text-primary-foreground transition-[scale] duration-200 ease-out group-active:scale-[0.97] motion-reduce:transition-none">
        <span className="relative block h-5 overflow-hidden leading-5">
          <span className={roll}>{children}</span>
          <span aria-hidden="true" className={roll}>
            {children}
          </span>
        </span>
        <span aria-hidden="true" className="relative flex size-4 overflow-hidden">
          <ReturnArrow className={slide} />
          <ReturnArrow className={slide} />
        </span>
      </span>
    </>
  );
  if (props.href !== undefined) {
    return (
      <a {...(props as ComponentPropsWithoutRef<"a">)} className={classes}>
        {inner}
      </a>
    );
  }
  const { type = "button", ...rest } = props as ComponentPropsWithoutRef<"button">;
  return (
    <button {...rest} type={type} className={classes}>
      {inner}
    </button>
  );
}
