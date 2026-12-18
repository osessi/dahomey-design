/*
 * Based on the Button component of shadcn/ui (https://ui.shadcn.com).
 * MIT License, Copyright (c) 2023 shadcn. Restyled for Dahomey Design, with
 * `loading` and `shortcut` added.
 */
"use client";

import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { FaLoader } from "@/components/dahomey/fa-loader";
// The silver variant's hairline (class `dahomey-silver`).
import "@/registry/dahomey/lib/silver.css";

/** Text in a brand colour, lifted towards the text colour so it reads on any surface. */
const INK = "text-[color-mix(in_srgb,var(--primary)_65%,var(--foreground))]";

const primary = "bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary),black_12%)]";
/** The mock-up's "Discret": a quiet filled surface. */
const soft = "bg-accent text-accent-foreground hover:bg-[color-mix(in_srgb,var(--accent),var(--foreground)_8%)]";
const SVG_SM = "[&_svg:not([class*='size-'])]:size-3.5";
const SVG_XS = "[&_svg:not([class*='size-'])]:size-3";

const buttonStyles = cva(
  "group/button relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-medium whitespace-nowrap outline-none select-none transition-[background-color,color,scale,opacity] duration-150 ease-out active:not-aria-disabled:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:not-aria-busy:opacity-50 aria-busy:cursor-progress motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary,
        secondary:
          // Brand 2 fill. The text turns white or black from the fill's lightness (OKLCH L < 0.59 → white).
          "bg-[var(--brand-2,var(--primary))] text-white hover:bg-[color-mix(in_oklab,var(--brand-2,var(--primary)),black_12%)] supports-[color:oklch(from_red_l_c_h)]:text-[color:oklch(from_var(--brand-2,var(--primary))_clamp(0,(0.59_-_l)_*_1000,1)_0_0)]",
        tonal: cn(
          "bg-[color-mix(in_srgb,var(--primary)_14%,transparent)] hover:bg-[color-mix(in_srgb,var(--primary)_22%,transparent)]",
          INK,
        ),
        silver: "dahomey-silver bg-secondary text-secondary-foreground hover:bg-accent",
        soft,
        link: cn("underline-offset-4 hover:underline", INK),
        icon: soft,
        destructive:
          "bg-[color-mix(in_srgb,var(--destructive)_14%,transparent)] text-[color-mix(in_srgb,var(--destructive)_65%,var(--foreground))] hover:bg-[color-mix(in_srgb,var(--destructive)_22%,transparent)]",
        /** shadcn names and meanings, so shadcn components calling buttonVariants look right. */
        default: primary,
        ghost: "bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent",
        outline:
          "border border-border bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent",
      },
      size: {
        xs: cn("h-6 gap-1 rounded-sm px-2 text-xs", SVG_XS),
        sm: cn("h-8 gap-1.5 rounded-sm px-3 text-[13px]", SVG_SM),
        md: "h-10 rounded-md px-4 text-sm",
        lg: "h-12 rounded-lg px-6 text-[15px]",
        /** shadcn names. */
        default: "h-10 rounded-md px-4 text-sm",
        icon: "size-10 rounded-md px-0",
        "icon-xs": cn("size-6 rounded-sm px-0", SVG_XS),
        "icon-sm": "size-8 rounded-sm px-0",
        "icon-lg": "size-12 rounded-lg px-0",
      },
    },
    // After the sizes, so these win over their height and padding.
    compoundVariants: [
      { variant: "link", class: "h-auto px-1" },
      { variant: "icon", size: "xs", class: "size-6 px-0" },
      { variant: "icon", size: "sm", class: "size-8 px-0" },
      { variant: "icon", size: ["md", "default"], class: "size-10 px-0" },
      { variant: "icon", size: "lg", class: "size-12 px-0" },
    ],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

/**
 * Button classes, conflicts resolved (tailwind-merge): a compound variant's
 * size-10 px-0 replaces the size's h-10 px-4 even when used outside Button,
 * e.g. `<Link className={buttonVariants({ variant: "icon" })} />`.
 */
function buttonVariants(props?: Parameters<typeof buttonStyles>[0]) {
  return cn(buttonStyles(props));
}

type Variant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;

const KBD_TONE: Record<Variant, string> = {
  primary: "bg-black/18",
  default: "bg-black/18",
  secondary: "bg-black/18",
  tonal: "bg-[color-mix(in_srgb,var(--primary)_16%,transparent)]",
  destructive: "bg-[color-mix(in_srgb,var(--destructive)_16%,transparent)]",
  silver: "bg-accent text-muted-foreground",
  soft: "bg-background/60 text-muted-foreground",
  ghost: "bg-accent text-muted-foreground",
  outline: "bg-accent text-muted-foreground",
  icon: "bg-background/60 text-muted-foreground",
  link: "bg-accent text-muted-foreground",
};

/* ---------- keyboard shortcut ---------- */

type Shortcut = { key: string; mod: boolean; ctrl: boolean; meta: boolean; alt: boolean; shift: boolean };

const KEY_ALIASES: Record<string, string> = { esc: "escape", return: "enter", space: " ", del: "delete", up: "arrowup", down: "arrowdown", left: "arrowleft", right: "arrowright" };

/** Parses "mod+k", "Enter", "shift+?", "mod++"… `mod` is ⌘ on Apple platforms and Ctrl elsewhere. */
function parseShortcut(shortcut: string): Shortcut {
  // Split on "+", except a trailing "+" which is the key itself.
  const parts = shortcut.trim().toLowerCase().split(/\+(?!$)/);
  const key = parts.pop() as string;
  const has = (...names: string[]) => names.some((n) => parts.includes(n));
  return {
    key: KEY_ALIASES[key] ?? key,
    mod: has("mod"),
    ctrl: has("ctrl", "control"),
    meta: has("meta", "cmd", "command"),
    alt: has("alt", "option"),
    shift: has("shift"),
  };
}

function matchesShortcut(s: Shortcut, e: KeyboardEvent, apple: boolean): boolean {
  const ctrl = s.ctrl || (s.mod && !apple);
  const meta = s.meta || (s.mod && apple);
  if (e.ctrlKey !== ctrl || e.metaKey !== meta || e.altKey !== s.alt) return false;
  const single = s.key.length === 1;
  const letter = /^[a-z0-9]$/.test(s.key);
  // Shift is only checked for letters, digits and named keys: "?" needs it anyway.
  if ((letter || !single) && e.shiftKey !== s.shift) return false;
  if (e.key?.toLowerCase() === s.key) return true;
  // Alt changes e.key on some layouts (alt+k → "˚"): fall back to the physical key.
  return letter && (e.code === `Key${s.key.toUpperCase()}` || e.code === `Digit${s.key}`);
}

const EDITABLE = "input:not([type=checkbox],[type=radio],[type=button],[type=submit],[type=reset],[type=range],[type=color]),textarea,select,[contenteditable]:not([contenteditable=false]),[role=textbox],[role=combobox]";
const INTERACTIVE = "button,a[href],summary,[role=button],[role=link],[role=menuitem],[role=option],[role=tab],[role=checkbox],[role=radio],[role=switch],input";

/** Plain keys (no Ctrl, ⌘ or Alt) stay with the focused field or control. */
function belongsToFocusedControl(target: EventTarget | null): boolean {
  return target instanceof Element && (target.closest(EDITABLE) !== null || target.closest(INTERACTIVE) !== null);
}

/** False when the button is hidden or sits in a part of the page the user cannot reach. */
function isReachable(el: HTMLElement | null): el is HTMLElement {
  if (!el?.isConnected) return false;
  if (el.closest('[inert],[aria-hidden="true"],[hidden]')) return false;
  return el.checkVisibility?.() !== false;
}

const KEY_LABELS: Record<string, string> = { enter: "↵", escape: "Esc", " ": "Space", arrowup: "↑", arrowdown: "↓", arrowleft: "←", arrowright: "→", backspace: "⌫", delete: "Del", tab: "Tab" };

const capitalise = (k: string) => (k.length === 1 ? k.toUpperCase() : k[0].toUpperCase() + k.slice(1));

/** Key hint for the eye, and the aria-keyshortcuts value. */
function shortcutKeys(s: Shortcut, apple: boolean): { visual: string[]; aria: string } {
  const modifiers: [boolean, string, string, string][] = [
    [s.ctrl || (s.mod && !apple), "⌃", "Ctrl", "Control"],
    [s.meta || (s.mod && apple), "⌘", "Meta", "Meta"],
    [s.alt, "⌥", "Alt", "Alt"],
    [s.shift, "⇧", "Shift", "Shift"],
  ];
  const on = modifiers.filter(([active]) => active);
  const ariaKey = s.key === " " ? "Space" : capitalise(s.key).replace(/^Arrow(.)/, (_, c: string) => `Arrow${c.toUpperCase()}`);
  return {
    visual: [...on.map(([, mac, other]) => (apple ? mac : other)), KEY_LABELS[s.key] ?? capitalise(s.key)],
    aria: [...on.map(([, , , aria]) => aria), ariaKey].join("+"),
  };
}

function isApplePlatform() {
  return /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
}

const noop = () => () => {};
/** False during server rendering and hydration, so the markup matches; true on Apple devices afterwards. */
function useApplePlatform() {
  return React.useSyncExternalStore(noop, isApplePlatform, () => false);
}

/* ---------- component ---------- */

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /** Shows a Fa loader, sets aria-busy and blocks clicks. The button keeps its width and its focus. */
    loading?: boolean;
    /** Accessible name of the loader. */
    loadingLabel?: string;
    /** Key or combo that clicks the button, shown as a key hint: "Enter", "mod+k", "shift+?"… */
    shortcut?: string;
  };

function Button({
  className,
  variant = "primary",
  size = "md",
  loading = false,
  loadingLabel = "Loading",
  shortcut,
  disabled,
  children,
  ref,
  ...props
}: ButtonProps) {
  const innerRef = React.useRef<HTMLElement | null>(null);
  const apple = useApplePlatform();
  const parsed = React.useMemo(() => (shortcut ? parseShortcut(shortcut) : null), [shortcut]);
  const inactive = Boolean(disabled || loading);

  React.useEffect(() => {
    if (!parsed || inactive) return;
    const plain = !parsed.mod && !parsed.ctrl && !parsed.meta && !parsed.alt;
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing) return;
      if (!matchesShortcut(parsed!, event, isApplePlatform())) return;
      if (plain && belongsToFocusedControl(event.target)) return;
      if (!isReachable(innerRef.current)) return;
      event.preventDefault();
      innerRef.current?.click();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [parsed, inactive]);

  const setRef = React.useCallback(
    (node: HTMLElement | null) => {
      innerRef.current = node;
      if (typeof ref === "function") return ref(node as HTMLButtonElement);
      if (ref) (ref as React.RefObject<HTMLElement | null>).current = node;
    },
    [ref],
  );

  const keys = parsed ? shortcutKeys(parsed, apple) : null;

  return (
    <ButtonPrimitive
      ref={setRef}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      disabled={inactive}
      focusableWhenDisabled={loading}
      aria-busy={loading || undefined}
      aria-keyshortcuts={keys?.aria}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      <span
        data-slot="button-label"
        className="inline-flex items-center justify-center gap-[inherit] transition-opacity duration-150 group-aria-busy/button:opacity-0"
      >
        {children}
        {keys && (
          <kbd
            aria-hidden="true"
            data-slot="button-kbd"
            className={cn(
              "-mr-1 inline-flex h-5 min-w-5 items-center justify-center gap-0.5 rounded-[4px] px-1 font-mono text-[11px] leading-none font-normal",
              KBD_TONE[variant ?? "primary"],
            )}
          >
            {keys.visual.map((k) => (
              <span key={k}>{k}</span>
            ))}
          </kbd>
        )}
      </span>
      {loading && (
        <span data-slot="button-loader" className="absolute inset-0 flex items-center justify-center">
          <FaLoader size="sm" color="currentColor" label={loadingLabel} />
        </span>
      )}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
export type { ButtonProps };
