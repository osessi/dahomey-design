"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type Device = "phone" | "tablet" | "browser" | "laptop";

/** The screen each device draws its content at, in CSS px, before it is scaled to fit. */
export const DEVICE_SCREENS: Record<Device, { width: number; height: number }> = {
  phone: { width: 390, height: 844 },
  tablet: { width: 820, height: 1180 },
  browser: { width: 1280, height: 800 },
  laptop: { width: 1280, height: 800 },
};

function useFit(ref: React.RefObject<HTMLElement | null>, width: number) {
  const [scale, setScale] = React.useState(0);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setScale(el.clientWidth / width);
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, width]);
  return scale;
}

/** The status bar of a phone or tablet: a time, then signal, network and battery marks. */
function StatusBar({ time, compact }: { time: string; compact?: boolean }) {
  return (
    <div aria-hidden="true" className={cn("flex items-center justify-between font-semibold text-foreground", compact ? "h-12 px-10 text-[15px]" : "h-8 px-6 text-[13px]")}>
      <span className="tabular-nums">{time}</span>
      <span className="flex items-center gap-1.5">
        <svg viewBox="0 0 18 12" className="h-[11px] w-[17px]">
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={i * 4.6} y={8 - i * 2.6} width="3.2" height={4 + i * 2.6} rx="0.8" fill="currentColor" opacity={i === 3 ? 0.35 : 1} />
          ))}
        </svg>
        <svg viewBox="0 0 16 12" className="h-[11px] w-[15px]">
          <path d="M8 10.6 5.6 8.2a3.4 3.4 0 0 1 4.8 0zM3.4 6a6.5 6.5 0 0 1 9.2 0M1.2 3.8a9.6 9.6 0 0 1 13.6 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <svg viewBox="0 0 27 13" className="h-[12px] w-[25px]">
          <rect x="0.75" y="0.75" width="22.5" height="11.5" rx="3.2" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
          <rect x="2.6" y="2.6" width="15" height="7.8" rx="1.8" fill="currentColor" />
          <path d="M25 4.6v3.8" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </span>
    </div>
  );
}

/**
 * A device to present a screen in: a phone, a tablet, a browser window or a laptop. The content
 * is laid out at the device's real screen size (390 × 844 for the phone, 1280 × 800 for the
 * browser…) and scaled down to the frame's width, so a real page or component reads true. The
 * frames are drawn, not photographed, and carry no maker's marks. By default the frame is an
 * image named by `label` and its content is hidden from assistive tech; with `interactive` the
 * content stays reachable.
 */
export function DeviceFrame({
  device = "phone",
  label,
  url,
  time = "9:41",
  statusBar = true,
  interactive = false,
  screen,
  children,
  className,
}: {
  device?: Device;
  /** What the screen shows, for screen readers (when not interactive). */
  label: string;
  /** The address in the browser bar. */
  url?: string;
  /** The time in the status bar. */
  time?: string;
  /** Draw the phone or tablet status bar over the content. */
  statusBar?: boolean;
  /** Keep the content reachable (links, buttons) instead of an image. */
  interactive?: boolean;
  /** Another screen size to lay the content out at. */
  screen?: { width: number; height: number };
  children: React.ReactNode;
  className?: string;
}) {
  const size = screen ?? DEVICE_SCREENS[device];
  const viewport = React.useRef<HTMLDivElement>(null);
  const scale = useFit(viewport, size.width);
  const hair = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)]";

  const content = (
    <div ref={viewport} className="relative w-full overflow-hidden bg-background" style={{ aspectRatio: `${size.width} / ${size.height}` }}>
      <div
        aria-hidden={interactive ? undefined : true}
        inert={interactive ? undefined : true}
        className="absolute top-0 left-0 flex origin-top-left flex-col overflow-hidden text-foreground"
        style={{
          width: size.width,
          height: size.height,
          transform: `scale(${scale || 1})`,
          visibility: scale > 0 ? undefined : "hidden",
        }}
      >
        {(device === "phone" || device === "tablet") && statusBar ? <StatusBar time={time} compact={device === "phone"} /> : null}
        <div className="relative min-h-0 flex-1">{children}</div>
        {device === "phone" ? <span aria-hidden="true" className="mx-auto mb-2 h-[5px] w-[134px] shrink-0 rounded-full bg-foreground/80" /> : null}
      </div>
    </div>
  );

  const shell = (() => {
    switch (device) {
      case "phone":
        return (
          <div className="relative mx-auto w-full max-w-[340px] rounded-[15%/7%] bg-[var(--surface-3,var(--muted))] p-[3%] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_16%,transparent)]">
            <span
              aria-hidden="true"
              className="absolute top-[14%] -left-[3px] h-[7%] w-[3px] rounded-l bg-[var(--surface-3,var(--muted))] shadow-[inset_1px_0_0_color-mix(in_srgb,var(--foreground)_16%,transparent)]"
            />
            <span
              aria-hidden="true"
              className="absolute top-[23%] -left-[3px] h-[7%] w-[3px] rounded-l bg-[var(--surface-3,var(--muted))] shadow-[inset_1px_0_0_color-mix(in_srgb,var(--foreground)_16%,transparent)]"
            />
            <span
              aria-hidden="true"
              className="absolute top-[19%] -right-[3px] h-[10%] w-[3px] rounded-r bg-[var(--surface-3,var(--muted))] shadow-[inset_-1px_0_0_color-mix(in_srgb,var(--foreground)_16%,transparent)]"
            />
            <div className="relative overflow-hidden rounded-[12.5%/5.8%]">
              {content}
              <span aria-hidden="true" className="absolute top-[2.6%] left-1/2 h-[3.4%] w-[30%] -translate-x-1/2 rounded-full bg-[#0b0b0a]" />
            </div>
          </div>
        );
      case "tablet":
        return (
          <div className="relative mx-auto w-full max-w-[560px] rounded-[30px] bg-[var(--surface-3,var(--muted))] p-[14px] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_16%,transparent)]">
            <span aria-hidden="true" className="absolute top-[6px] left-1/2 size-[5px] -translate-x-1/2 rounded-full bg-[#0b0b0a]" />
            <div className="overflow-hidden rounded-[18px]">{content}</div>
          </div>
        );
      case "laptop":
        return (
          <div className="mx-auto w-full max-w-[880px]">
            <div className={cn("mx-[7%] rounded-t-[16px] bg-[var(--surface-3,var(--muted))] p-[1.6%] pb-[2.4%]", hair)}>
              <div className="overflow-hidden rounded-[4px]">{content}</div>
            </div>
            <div aria-hidden="true" className={cn("relative h-3.5 rounded-b-[12px] bg-[var(--surface-2,var(--muted))]", hair)}>
              <span className="absolute top-0 left-1/2 h-1.5 w-[16%] -translate-x-1/2 rounded-b-md bg-[var(--surface-3,var(--muted))]" />
            </div>
          </div>
        );
      default:
        return (
          <div className={cn("w-full overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))] shadow-[0_24px_48px_-28px_rgb(0_0_0/0.5)]", hair)}>
            <div aria-hidden="true" className="flex h-9 items-center gap-3 border-b border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] px-3">
              <span className="flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="size-2.5 rounded-full shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_24%,transparent)]" />
                ))}
              </span>
              {url ? (
                <span className="mx-auto flex h-6 max-w-[60%] min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md bg-[var(--surface-2,var(--muted))] px-3 font-mono text-[11px] text-muted-foreground">
                  <svg viewBox="0 0 12 12" className="size-2.5 shrink-0">
                    <rect x="2.5" y="5.2" width="7" height="5" rx="1" fill="currentColor" />
                    <path d="M4 5.2V4a2 2 0 0 1 4 0v1.2" fill="none" stroke="currentColor" strokeWidth="1.2" />
                  </svg>
                  <span className="truncate">{url}</span>
                </span>
              ) : null}
              <span className="w-[42px]" />
            </div>
            {content}
          </div>
        );
    }
  })();

  return (
    <figure role={interactive ? undefined : "img"} aria-label={label} className={cn("m-0 w-full", className)}>
      {shell}
    </figure>
  );
}
