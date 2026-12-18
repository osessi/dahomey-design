"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useOnScreen } from "@/components/dahomey/refined/refined-ui";

export type IllustrationKind = "focus" | "speed" | "scale" | "release";

const LINE = "color-mix(in srgb, var(--foreground) 14%, transparent)";
const SOFT = "color-mix(in srgb, var(--foreground) 9%, transparent)";

/* One stylesheet for the four scenes; every animation rests off screen and under reduced motion. */
const CSS = `
.fi-scene[data-paused] *{animation-play-state:paused!important}
@media (prefers-reduced-motion: reduce){.fi-scene *{animation:none!important}}
.fi-scene *{transform-box:fill-box}
@keyframes fi-reticle{0%,30%{transform:translateY(0)}36%,63%{transform:translateY(64px)}69%,96%{transform:translateY(32px)}100%{transform:translateY(0)}}
@keyframes fi-row0{0%,30%{opacity:1}36%,96%{opacity:.32}100%{opacity:1}}
@keyframes fi-row1{0%,63%{opacity:.32}69%,96%{opacity:1}100%{opacity:.32}}
@keyframes fi-row2{0%,30%{opacity:.32}36%,63%{opacity:1}69%,100%{opacity:.32}}
@keyframes fi-type{0%,8%{transform:scaleX(0)}38%,100%{transform:scaleX(1)}}
@keyframes fi-key{0%,4%{transform:translateY(0)}6%{transform:translateY(1.5px)}9%,100%{transform:translateY(0)}}
@keyframes fi-result{0%,40%{opacity:0;transform:translateY(8px)}48%,88%{opacity:1;transform:none}96%,100%{opacity:0;transform:none}}
@keyframes fi-caret{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes fi-pulse{0%{offset-distance:0%;opacity:0}6%{opacity:1}74%{offset-distance:100%;opacity:1}80%,100%{offset-distance:100%;opacity:0}}
@keyframes fi-done{0%,76%{opacity:0;transform:scale(.5)}82%,92%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1)}}
`;

/** Per-cell keyframes need a literal start, so each wave gets its own rule. */
const cellRule = (wave: number) => `@keyframes fi-cell-${wave}{0%,${wave * 22}%{opacity:0;transform:scale(.4)}${wave * 22 + 7}%,86%{opacity:1;transform:scale(1)}94%,100%{opacity:0;transform:scale(.4)}}`;
const nodeRule = (i: number, at: number) => `@keyframes fi-node-${i}{0%,${at}%{fill:${SOFT}}${at + 3}%,90%{fill:var(--primary)}97%,100%{fill:${SOFT}}}`;
const NODE_AT = [2, 24, 46, 68];
const EXTRA = [0, 1, 2].map(cellRule).join("") + NODE_AT.map((a, i) => nodeRule(i, a)).join("");

function Focus() {
  const rows = [
    { w: 150, tag: 46 },
    { w: 118, tag: 38 },
    { w: 168, tag: 52 },
  ];
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const r = rows[i % 3];
        const y = 40 + i * 32;
        const live = i < 3;
        return (
          <g key={i} style={live ? { animation: `fi-row${i} 7s ease-in-out infinite` } : { opacity: 0.32 }}>
            <rect x={62} y={y - 5} width={10} height={10} rx={3} fill="none" stroke={LINE} strokeWidth={1.5} />
            <rect x={84} y={y - 4} width={r.w} height={8} rx={4} fill="var(--foreground)" opacity={0.55} />
            <rect x={84 + r.w + 10} y={y - 4} width={r.tag - 20} height={8} rx={4} fill={i === 0 ? "var(--primary)" : i === 1 ? "var(--brand-2)" : SOFT} opacity={0.8} />
          </g>
        );
      })}
      <g style={{ animation: "fi-reticle 7s cubic-bezier(.7,0,.2,1) infinite" }}>
        {[
          "M50 24h8M50 24v8",
          "M274 24h-8M274 24v8",
          "M50 56h8M50 56v-8",
          "M274 56h-8M274 56v-8",
        ].map((d) => (
          <path key={d} d={d} stroke="var(--foreground)" strokeWidth={1.5} strokeLinecap="round" fill="none" />
        ))}
      </g>
    </>
  );
}

function Speed() {
  return (
    <>
      <rect x={40} y={46} width={240} height={36} rx={9} fill="var(--background)" stroke={LINE} strokeWidth={1.2} />
      <g style={{ animation: "fi-key 3.6s ease-out infinite" }}>
        <rect x={52} y={55} width={30} height={18} rx={4} fill={SOFT} stroke={LINE} />
        <text x={67} y={67.5} textAnchor="middle" fontSize={9} fontFamily="var(--font-mono, monospace)" fill="var(--muted-foreground)">
          ⌘K
        </text>
      </g>
      <rect x={94} y={60} width={120} height={8} rx={4} fill="var(--foreground)" opacity={0.75} style={{ transformOrigin: "left", animation: "fi-type 3.6s steps(9,end) infinite" }} />
      <rect x={218} y={56} width={1.5} height={16} fill="var(--primary)" style={{ animation: "fi-caret .9s step-end infinite" }} />
      <g style={{ animation: "fi-result 3.6s cubic-bezier(.2,.8,.2,1) infinite" }}>
        <rect x={40} y={94} width={240} height={34} rx={9} fill={SOFT} />
        <circle cx={60} cy={111} r={7} fill="var(--primary)" />
        <path d="M56.6 111.2l2.3 2.3 4.2-4.6" stroke="var(--primary-foreground)" strokeWidth={1.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x={76} y={107} width={110} height={8} rx={4} fill="var(--foreground)" opacity={0.55} />
        <text x={268} y={114} textAnchor="end" fontSize={9.5} fontFamily="var(--font-mono, monospace)" fill="var(--muted-foreground)">
          40 ms
        </text>
      </g>
      <rect x={40} y={136} width={180} height={8} rx={4} fill={SOFT} opacity={0.7} />
    </>
  );
}

function Scale() {
  const cells: React.ReactNode[] = [];
  const size = 22;
  const gap = 6;
  const x0 = 160 - (4 * size + 3 * gap) / 2;
  const y0 = 100 - (4 * size + 3 * gap) / 2;
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++) {
      const wave = r === 0 && c === 0 ? 0 : r < 2 && c < 2 ? 1 : 2;
      cells.push(
        <rect
          key={`${r}-${c}`}
          x={x0 + c * (size + gap)}
          y={y0 + r * (size + gap)}
          width={size}
          height={size}
          rx={5}
          fill={wave === 0 ? "var(--primary)" : wave === 1 ? "var(--brand-2)" : SOFT}
          stroke={wave === 2 ? LINE : "none"}
          style={{ transformOrigin: "center", animation: `fi-cell-${wave} 6s cubic-bezier(.2,.8,.2,1) ${(r + c) * 0.06}s infinite both` }}
        />,
      );
    }
  return (
    <>
      <rect x={x0 - 10} y={y0 - 10} width={4 * size + 3 * gap + 20} height={4 * size + 3 * gap + 20} rx={12} fill="none" stroke={LINE} strokeDasharray="3 4" />
      {cells}
      {["×1", "×4", "×16"].map((t, i) => (
        <text key={t} x={262} y={70 + i * 30} fontSize={10} fontFamily="var(--font-mono, monospace)" fill="var(--muted-foreground)" style={{ animation: `fi-cell-${i} 6s cubic-bezier(.2,.8,.2,1) infinite both`, transformOrigin: "center" }}>
          {t}
        </text>
      ))}
    </>
  );
}

function Release({ steps }: { steps: string[] }) {
  const xs = [50, 123, 196, 270];
  const d = `M${xs[0]} 92 L${xs[3]} 92`;
  return (
    <>
      <path d={d} stroke={LINE} strokeWidth={1.5} fill="none" />
      {xs.map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={92} r={9} fill={SOFT} stroke={LINE} strokeWidth={1.2} style={{ animation: `fi-node-${i} 5s linear infinite` }} />
          <text x={x} y={124} textAnchor="middle" fontSize={9.5} fontFamily="var(--font-mono, monospace)" fill="var(--muted-foreground)">
            {steps[i]}
          </text>
        </g>
      ))}
      <circle r={3.5} fill="var(--foreground)" style={{ offsetPath: `path("${d}")`, animation: "fi-pulse 5s linear infinite" } as React.CSSProperties} />
      <g style={{ transformOrigin: "center", animation: "fi-done 5s cubic-bezier(.2,.8,.2,1) infinite" }}>
        <rect x={232} y={44} width={76} height={22} rx={11} fill="var(--primary)" />
        <text x={270} y={58.5} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--primary-foreground)">
          {steps[4] ?? "v2.4"}
        </text>
      </g>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={34 + i * 24} y={150} width={18} height={6} rx={3} fill={SOFT} />
      ))}
    </>
  );
}

/**
 * Four small scenes for feature cards, drawn in lines and the theme colours, each one looping
 * quietly: focus (a frame moves from task to task and the rest dims), speed (a shortcut, a typed
 * query, a result at once), scale (one tile, then four, then sixteen) and release (a change
 * travels from commit to live). Decorative: put the meaning in the card's title and text.
 * Paused off screen; still under prefers-reduced-motion.
 */
export function FeatureIllustration({
  kind,
  releaseSteps = ["Commit", "Relecture", "Tests", "En ligne", "v2.4"],
  className,
}: {
  kind: IllustrationKind;
  /** The four stops and the version tag of the release scene. */
  releaseSteps?: string[];
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const visible = useOnScreen(ref, 0.1);
  const dots = React.useId().replace(/:/g, "");
  return (
    <div ref={ref} aria-hidden="true" data-paused={visible ? undefined : ""} className={cn("fi-scene relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[var(--surface-2,var(--muted))]", className)}>
      <style>{CSS + EXTRA}</style>
      <svg viewBox="0 0 320 200" className="absolute inset-0 size-full">
        <defs>
          <pattern id={dots} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.8" fill="color-mix(in srgb, var(--foreground) 12%, transparent)" />
          </pattern>
        </defs>
        <rect width="320" height="200" fill={`url(#${dots})`} />
        {kind === "focus" ? <Focus /> : kind === "speed" ? <Speed /> : kind === "scale" ? <Scale /> : <Release steps={releaseSteps} />}
      </svg>
    </div>
  );
}

/** A feature card: the scene on top, then the title and a line or two. */
export function FeatureCard({ kind, title, text, className }: { kind: IllustrationKind; title: string; text: string; className?: string }) {
  return (
    <article className={cn("grid content-start gap-4 rounded-2xl bg-[var(--surface-1,var(--card))] p-3 pb-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_8%,transparent)]", className)}>
      <FeatureIllustration kind={kind} />
      <div className="px-2">
        <h3 className="text-[16px] font-semibold tracking-[-0.015em]">{title}</h3>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">{text}</p>
      </div>
    </article>
  );
}
