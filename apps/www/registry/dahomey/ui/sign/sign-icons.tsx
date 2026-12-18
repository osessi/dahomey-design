/*
 * The few glyphs the signature family needs, drawn on a 24-unit grid with a
 * 1.7 stroke, so the family installs without an icon package.
 */
import * as React from "react";
import { cn } from "@/lib/utils";

const PATHS = {
  pen: "M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17v3ZM14.5 7.5l3 3",
  signature: "M3 17c3-1 4.5-9 7-9 1.8 0-.6 7 1.2 7 1.3 0 2-3 3.3-3 1 0 .8 2.2 2 2.2.8 0 1.5-.7 2.5-1.2M3 21h18",
  initials: "M3.5 18 7.5 6l4 12M5 14h5M14 6v12h2.2a4.3 4.3 0 0 0 4.3-4.3v-3.4A4.3 4.3 0 0 0 16.2 6H14Z",
  date: "M4.5 6.5h15v13h-15zM4.5 10.5h15M9 4v4M15 4v4",
  text: "M5 7V5h14v2M12 5v14M9.5 19h5",
  checkbox: "M5 5h14v14H5zM8.5 12.2l2.4 2.4 4.6-5",
  undo: "M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11",
  clear: "M5 19h14M7.5 15.5 16 7l3 3-8.5 8.5H7.5v-3Z",
  upload: "M12 15V4M7.5 8.5 12 4l4.5 4.5M5 15v4h14v-4",
  type: "M5 7V5h9v2M9.5 5v14M8 19h3M14 13v-1.5h6V13M17 11.5V19M16 19h2",
  draw: "M3.5 16.5c2.5-2 4-6.5 6-6.5 2.4 0-1 8 2 8 2.6 0 3.6-5 6.6-5 1.3 0 1.9 1 2.4 2",
  close: "M6 6l12 12M18 6 6 18",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  grip: "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01",
  trash: "M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5",
  copy: "M8.5 8.5h11v11h-11zM15.5 8.5v-4h-11v11h4",
  arrowUp: "M12 19V5M6 11l6-6 6 6",
  arrowDown: "M12 5v14M6 13l6 6 6-6",
  arrowRight: "M5 12h14M13 6l6 6-6 6",
  chevronLeft: "M15 5l-7 7 7 7",
  chevronRight: "M9 5l7 7-7 7",
  download: "M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14",
  print: "M7 9V4h10v5M7 17H4.5V9.5h15V17H17M7 14h10v6H7z",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  send: "M4 12 20 4l-5 16-3.5-6.5L4 12ZM11.5 13.5 20 4",
  eye: "M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12ZM12 14.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6Z",
  flag: "M5.5 21V4M5.5 4.5h12l-2.5 4 2.5 4h-12",
  ban: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM5.6 5.6l12.8 12.8",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5zM17.5 14H20M14 20h1.5",
  scan: "M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M4 12h16",
  shield: "M12 3.5 19 6v5.5c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6l7-2.5Z",
  users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3 20c.6-3.4 3-5.5 6-5.5s5.4 2.1 6 5.5M15.5 4.3a3.5 3.5 0 0 1 0 6.4M17.5 14.8c1.9.7 3.2 2.5 3.5 5.2",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2",
  file: "M6 3.5h8l4.5 4.5v12.5H6zM13.5 3.5V8.5h5",
  zoomIn: "M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20.5 20.5l-5-5M10.5 7.5v6M7.5 10.5h6",
  zoomOut: "M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20.5 20.5l-5-5M7.5 10.5h6",
  fit: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
  more: "M6 12h.01M12 12h.01M18 12h.01",
} as const;

export type SignIconName = keyof typeof PATHS;

export function SignIcon({ name, className, strokeWidth = 1.7, ...props }: { name: SignIconName; strokeWidth?: number } & Omit<React.ComponentProps<"svg">, "children">) {
  const round = name === "grip" || name === "more";
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={round ? 2.6 : strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4 shrink-0", className)}
      {...props}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

/* The Dahomey rosette (eight lobes) with a check that draws itself in: the family's
 * sign of a completed or valid state, never a bare checkmark. */
function rosettePath(): string {
  const point = (i: number) => {
    const a = ((i + 0.5) * 2 * Math.PI) / 8 - Math.PI / 2;
    return `${(12 + 9.6 * Math.cos(a)).toFixed(2)} ${(12 + 9.6 * Math.sin(a)).toFixed(2)}`;
  };
  let d = `M${point(0)}`;
  for (let i = 1; i <= 8; i++) d += `A4 4 0 0 1 ${point(i)}`;
  return `${d}Z`;
}
const ROSETTE = rosettePath();

const ROSETTE_CSS =
  ".dh-sr{overflow:visible;flex:none}.dh-sr-l{fill:var(--dh-sr-fill,var(--primary))}.dh-sr-c{fill:none;stroke:var(--dh-sr-ink,var(--primary-foreground));stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1}" +
  ".dh-sr[data-animate]{animation:dh-sr-in .5s cubic-bezier(.2,1.4,.4,1) var(--dh-sr-delay,0s) both}.dh-sr[data-animate] .dh-sr-c{stroke-dashoffset:1;animation:dh-sr-c .35s ease-out calc(var(--dh-sr-delay,0s) + .22s) forwards}" +
  "@keyframes dh-sr-in{from{opacity:0;transform:scale(.3) rotate(-60deg)}to{opacity:1;transform:none}}@keyframes dh-sr-c{to{stroke-dashoffset:0}}" +
  "@media (prefers-reduced-motion: reduce){.dh-sr[data-animate],.dh-sr[data-animate] .dh-sr-c{animation:none;stroke-dashoffset:0}}";

export function SignRosette({ size = 20, animate = false, label, className, style }: { size?: number; animate?: boolean; label?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <>
      <style href="dahomey-sign-rosette" precedence="default">
        {ROSETTE_CSS}
      </style>
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        data-animate={animate || undefined}
        {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
        className={cn("dh-sr", className)}
        style={{ transformOrigin: "center", ...style }}
      >
        <path className="dh-sr-l" d={ROSETTE} />
        <path className="dh-sr-c" d="M7.7 12.4l2.9 2.9 5.7-6.1" pathLength={1} />
      </svg>
    </>
  );
}
