import type * as React from "react";
import { cn } from "@/lib/utils";

/* The AI family's icons: 24-unit grid, 1.6 stroke, round joins. No icon library needed. */

const PATHS = {
  arrowUp: <path d="M12 19V5m-6 6 6-6 6 6" />,
  arrowDown: <path d="M12 5v14m-6-6 6 6 6-6" />,
  stop: <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" stroke="none" />,
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
    </>
  ),
  paperclip: <path d="m20 11.5-7.6 7.6a4.6 4.6 0 0 1-6.5-6.5l8-8a3.1 3.1 0 0 1 4.4 4.4l-8 8a1.5 1.5 0 0 1-2.2-2.2l7.3-7.3" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="m5 12.5 4.5 4.5L19 7" />,
  copy: (
    <>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" />
      <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
    </>
  ),
  thumbUp: <path d="M7.5 10.5v9h-3v-9h3Zm0 0 3.6-6.2a1.6 1.6 0 0 1 3 .9l-.6 3.8h5a2 2 0 0 1 2 2.3l-1.1 6.4a2 2 0 0 1-2 1.8H7.5" />,
  thumbDown: <path d="M7.5 13.5v-9h-3v9h3Zm0 0 3.6 6.2a1.6 1.6 0 0 0 3-.9l-.6-3.8h5a2 2 0 0 0 2-2.3l-1.1-6.4a2 2 0 0 0-2-1.8H7.5" />,
  retry: <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4h4" />,
  chevronDown: <path d="m7 10 5 5 5-5" />,
  chevronRight: <path d="m10 7 5 5-5 5" />,
  chevronLeft: <path d="m14 7-5 5 5 5" />,
  slash: <path d="M15 4 9 20" />,
  file: (
    <>
      <path d="M13.5 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8.5l-5-5Z" />
      <path d="M13.5 3.5v5h5" />
    </>
  ),
  image: (
    <>
      <rect x="4" y="4.5" width="16" height="15" rx="2.5" />
      <path d="m4.5 16 4.2-4.2a1.5 1.5 0 0 1 2.1 0L16 17m-2.5-2.5 1.7-1.7a1.5 1.5 0 0 1 2.1 0L20 15.5" />
      <circle cx="15" cy="9" r="1.4" />
    </>
  ),
  play: <path d="M8 5.5v13a.8.8 0 0 0 1.2.7l10.3-6.5a.8.8 0 0 0 0-1.4L9.2 4.8A.8.8 0 0 0 8 5.5Z" fill="currentColor" stroke="none" />,
  pause: (
    <>
      <rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none" />
      <rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  record: <circle cx="12" cy="12" r="6" fill="currentColor" stroke="none" />,
  download: <path d="M12 4v11m-5-5 5 5 5-5M5 19.5h14" />,
  trash: <path d="M5 7h14M10 7V5h4v2m-7 0 .8 11.2a2 2 0 0 0 2 1.8h4.4a2 2 0 0 0 2-1.8L17 7" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="m20 20-4.5-4.5" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.3 2.4 3.4 5.2 3.4 8.5s-1.1 6.1-3.4 8.5c-2.3-2.4-3.4-5.2-3.4-8.5s1.1-6.1 3.4-8.5Z" />
    </>
  ),
  tool: <path d="M14.5 6.5a4 4 0 0 0 5 5l-8.8 8.8a2.1 2.1 0 0 1-3-3l8.8-8.8a4 4 0 0 1-2-2Zm0 0 3-3" />,
  code: <path d="m9 8-4 4 4 4m6-8 4 4-4 4" />,
  sparkle: <path d="M12 3.5c.6 4.4 2.1 5.9 6.5 6.5-4.4.6-5.9 2.1-6.5 6.5-.6-4.4-2.1-5.9-6.5-6.5 4.4-.6 5.9-2.1 6.5-6.5ZM18.5 15.5c.3 1.9.9 2.6 2.8 2.8-1.9.3-2.5.9-2.8 2.8-.3-1.9-.9-2.5-2.8-2.8 1.9-.2 2.5-.9 2.8-2.8Z" />,
  translate: <path d="M4 5.5h9M8.5 4v1.5c0 4-2 7-5 8.5m2.5-5c1 2 3 3.6 5.5 4.3M12.5 20l3.8-9 3.7 9m-6.3-2.8h5.2" />,
  list: <path d="M9 7h11M9 12h11M9 17h11M4.5 7h.01M4.5 12h.01M4.5 17h.01" />,
  calc: (
    <>
      <rect x="5" y="3.5" width="14" height="17" rx="2.5" />
      <path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  menu: <path d="M4.5 7h15M4.5 12h15M4.5 17h15" />,
  panel: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <path d="M14.5 4.5v15" />
    </>
  ),
  phone: <path d="M6.5 4h3l1.5 4-2 1.3a10 10 0 0 0 5.7 5.7L16 13l4 1.5v3a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4Z" />,
  chat: <path d="M5 18.5V7a2.5 2.5 0 0 1 2.5-2.5h9A2.5 2.5 0 0 1 19 7v6.5a2.5 2.5 0 0 1-2.5 2.5H9.2L5 18.5Z" />,
  volume: <path d="M4.5 9.5v5h3.2l4.3 3.8V5.7L7.7 9.5H4.5Zm11-1a5 5 0 0 1 0 7m2.5-9.5a8.5 8.5 0 0 1 0 12" />,
  volumeOff: <path d="M4.5 9.5v5h3.2l4.3 3.8V5.7L7.7 9.5H4.5Zm11.5.5 4 4m0-4-4 4" />,
  pin: <path d="M9 4.5h6l-1 5 3 3v1.5H7V12.5l3-3-1-5ZM12 14v5.5" />,
  archive: (
    <>
      <rect x="3.5" y="4.5" width="17" height="4" rx="1.2" />
      <path d="M5 8.5v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9M10 12.5h4" />
    </>
  ),
} satisfies Record<string, React.ReactNode>;

export type AiIconName = keyof typeof PATHS;

export function AiIcon({ name, className, ...props }: { name: AiIconName } & Omit<React.SVGProps<SVGSVGElement>, "name">) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4 shrink-0", className)}
      {...props}
    >
      {PATHS[name]}
    </svg>
  );
}

/** The Dahomey rosette with its check drawn in: the family's sign for « done ». */
export function AiRosette({ size = 16, className }: { size?: number; className?: string }) {
  const points = 12;
  let d = "";
  for (let i = 0; i <= points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? 9.4 : 11;
    d += `${i ? "L" : "M"}${(12 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`;
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={cn("dh-ai-rosette shrink-0 overflow-visible", className)}>
      <path d={`${d}Z`} fill="var(--primary)" strokeLinejoin="round" stroke="var(--primary)" strokeWidth={1.2} />
      <path d="M7.7 12.4l2.9 2.9 5.7-6.1" pathLength={1} fill="none" stroke="var(--primary-foreground)" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Classes of the family's round icon buttons (ghost by default). */
export const ICON_BUTTON =
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-[background-color,color,transform] duration-150 outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none motion-reduce:active:scale-100";

/** The CSS the family shares: rosette entrance, spinner, shimmer. Rendered once per component tree. */
export const AI_CSS =
  ".dh-ai-rosette{animation:dh-ai-ros .5s cubic-bezier(.2,1.4,.4,1) both}.dh-ai-rosette path+path{stroke-dasharray:1;stroke-dashoffset:1;animation:dh-ai-chk .35s ease-out .2s forwards}" +
  "@keyframes dh-ai-ros{from{opacity:0;transform:scale(.4) rotate(-50deg)}}@keyframes dh-ai-chk{to{stroke-dashoffset:0}}" +
  "@keyframes dh-ai-spin{to{transform:rotate(360deg)}}.dh-ai-spin{animation:dh-ai-spin .9s linear infinite}" +
  "@keyframes dh-ai-pulse{50%{opacity:.35}}.dh-ai-pulse{animation:dh-ai-pulse 1.2s ease-in-out infinite}" +
  "@media (prefers-reduced-motion:reduce){.dh-ai-rosette,.dh-ai-rosette path+path{animation:none;stroke-dashoffset:0}.dh-ai-spin,.dh-ai-pulse{animation:none}}";

/** A small arc that turns: work in progress. */
export function AiSpinner({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("dh-ai-spin size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <circle cx="12" cy="12" r="8" opacity={0.2} />
      <path d="M20 12a8 8 0 0 0-8-8" />
    </svg>
  );
}
