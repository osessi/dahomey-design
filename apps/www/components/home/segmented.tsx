"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type SegmentOption<T extends string> = {
  value: T;
  label: ReactNode;
  title?: string;
  /** Accessible name when the label is an icon. */
  ariaLabel?: string;
};

type Thumb = { x: number; y: number; w: number; h: number };

/**
 * The site's one segmented control: a few choices on a quiet track, the chosen
 * one on a raised tint that glides between them. As toggle buttons
 * (aria-pressed, the default) or as a radio group (one tab stop, arrow keys).
 */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  mono = false,
  radio = false,
  disabled = false,
  className,
}: {
  /** Accessible name of the group. */
  label: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T, event: MouseEvent<HTMLButtonElement>) => void;
  mono?: boolean;
  /** ARIA radio group: one tab stop, arrows (and Home, End) move the choice. */
  radio?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<Thumb | null>(null);
  // The first position is placed, not animated.
  const [glide, setGlide] = useState(false);
  const selected = options.findIndex((o) => o.value === value);

  useLayoutEffect(() => {
    const group = ref.current;
    if (!group) return;
    const measure = () => {
      const button = group.querySelectorAll<HTMLButtonElement>(":scope > button")[selected];
      // Hidden (a folded panel) or not laid out: the chosen button wears the tint itself.
      if (!button || button.offsetWidth === 0) return setThumb(null);
      const next = { x: button.offsetLeft, y: button.offsetTop, w: button.offsetWidth, h: button.offsetHeight };
      setThumb((t) => (t && t.x === next.x && t.y === next.y && t.w === next.w && t.h === next.h ? t : next));
    };
    measure();
    if (typeof ResizeObserver !== "function") return;
    const observer = new ResizeObserver(measure);
    observer.observe(group);
    // A web font landing resizes the buttons, not always the group.
    group.querySelectorAll(":scope > button").forEach((b) => observer.observe(b));
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [selected, options.length]);

  useLayoutEffect(() => {
    if (!thumb || glide) return;
    const frame = requestAnimationFrame(() => setGlide(true));
    return () => cancelAnimationFrame(frame);
  }, [thumb, glide]);

  const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!radio) return;
    const last = options.length - 1;
    const keys: Record<string, number> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    // Focus follows the choice; the click carries it, like a pointer would.
    const button = ref.current?.querySelectorAll<HTMLButtonElement>(":scope > button")[next];
    button?.focus();
    button?.click();
  };

  return (
    <div
      ref={ref}
      role={radio ? "radiogroup" : "group"}
      aria-label={label}
      aria-disabled={disabled || undefined}
      data-segmented=""
      className={cn(
        "relative inline-flex gap-0.5 rounded-md bg-(--seg-track) p-[3px]",
        disabled && "opacity-45",
        className,
      )}
    >
      {thumb && (
        <span
          aria-hidden="true"
          data-segmented-thumb=""
          className={cn(
            "pointer-events-none absolute top-0 left-0 rounded-[5px] bg-(--seg-thumb) shadow-(--seg-shadow)",
            glide && "transition-[transform,width,height] duration-250 ease-[cubic-bezier(0.3,0.7,0.2,1)] motion-reduce:transition-none",
          )}
          style={{ width: thumb.w, height: thumb.h, transform: `translate(${thumb.x}px, ${thumb.y}px)` }}
        />
      )}
      {options.map((o, i) => {
        const on = i === selected;
        return (
          <button
            key={o.value}
            type="button"
            {...(radio ? { role: "radio", "aria-checked": on, tabIndex: on || (selected < 0 && i === 0) ? 0 : -1 } : { "aria-pressed": on })}
            aria-label={o.ariaLabel}
            title={o.title}
            disabled={disabled}
            onClick={(e) => onChange(o.value, e)}
            onKeyDown={(e) => move(e, i)}
            className={cn(
              "relative inline-flex h-[26px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[5px] px-2 text-xs whitespace-nowrap outline-none transition-colors duration-200 motion-reduce:transition-none",
              "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed",
              on ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              // Before the thumb is measured (first paint), the chosen button carries the tint itself.
              on && !thumb && "bg-(--seg-thumb) shadow-(--seg-shadow)",
              mono && "font-mono",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
