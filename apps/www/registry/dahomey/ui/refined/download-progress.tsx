"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, Rosette } from "@/components/dahomey/refined/refined-ui";
import { formatBytes, formatWait, transferLeft } from "@/components/dahomey/refined/screens-core";

export type DownloadState = "queued" | "running" | "paused" | "done" | "failed";

export type Download = {
  id: string;
  name: string;
  /** Total size in bytes. */
  size: number;
  /** Bytes received so far. */
  received: number;
  /** Current rate in bytes per second. */
  rate?: number;
  state: DownloadState;
  /** A short kind shown in the file tile: « PDF », « ZIP ». Default: the extension. */
  kind?: string;
  /** Why it failed. */
  error?: string;
};

const TEXT = {
  fr: {
    queued: "En attente",
    paused: "En pause",
    done: "Terminé",
    failed: "Échec",
    of: "sur",
    left: "restantes",
    pause: "Mettre en pause",
    resume: "Reprendre",
    cancel: "Annuler",
    retry: "Réessayer",
    open: "Ouvrir",
    list: "Téléchargements",
    finished: "téléchargé",
  },
  en: {
    queued: "Queued",
    paused: "Paused",
    done: "Done",
    failed: "Failed",
    of: "of",
    left: "left",
    pause: "Pause",
    resume: "Resume",
    cancel: "Cancel",
    retry: "Retry",
    open: "Open",
    list: "Downloads",
    finished: "downloaded",
  },
};

const CELLS = 32;

/**
 * Downloads, one row each: a file tile, the name, a gauge of 32 control cells that fill as the
 * bytes arrive, the bytes and the time left in mono, and the actions of the state (pause or
 * resume, cancel, retry, open). The gauge is a real progressbar with a spoken value; a finished
 * or failed download is announced once. The rows are driven by your data: pass the bytes, the
 * rate and the state, and handle the callbacks.
 */
export function DownloadProgress({
  items,
  onPause,
  onResume,
  onCancel,
  onRetry,
  onOpen,
  locale = "fr",
  label,
  className,
}: {
  items: Download[];
  onPause?: (id: string) => void;
  onResume?: (id: string) => void;
  onCancel?: (id: string) => void;
  onRetry?: (id: string) => void;
  onOpen?: (id: string) => void;
  locale?: "fr" | "en";
  label?: string;
  className?: string;
}) {
  const t = TEXT[locale];
  const [news, setNews] = React.useState("");
  const seen = React.useRef(new Map<string, DownloadState>());
  React.useEffect(() => {
    for (const d of items) {
      const before = seen.current.get(d.id);
      if (before && before !== d.state && (d.state === "done" || d.state === "failed")) setNews(d.state === "done" ? `${d.name} ${t.finished}` : `${d.name} : ${t.failed}`);
      seen.current.set(d.id, d.state);
    }
  }, [items, t]);

  return (
    <div className={cn("w-full", className)}>
      <ul aria-label={label ?? t.list} className="grid gap-px overflow-hidden rounded-xl bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)] p-px">
        {items.map((d) => (
          <Row key={d.id} d={d} t={t} locale={locale} on={{ onPause, onResume, onCancel, onRetry, onOpen }} />
        ))}
      </ul>
      <p aria-live="polite" className="sr-only">
        {news}
      </p>
    </div>
  );
}

function Row({
  d,
  t,
  locale,
  on,
}: {
  d: Download;
  t: (typeof TEXT)["fr"];
  locale: "fr" | "en";
  on: Record<"onPause" | "onResume" | "onCancel" | "onRetry" | "onOpen", ((id: string) => void) | undefined>;
}) {
  const { ratio, seconds } = transferLeft(d.received, d.size, d.state === "running" ? (d.rate ?? 0) : 0);
  const filled = Math.round(ratio * CELLS);
  const kind = (d.kind ?? d.name.split(".").pop() ?? "").slice(0, 4).toUpperCase();
  const pct = Math.round(ratio * 100);
  const status =
    d.state === "running"
      ? `${formatBytes(d.received, locale)} ${t.of} ${formatBytes(d.size, locale)}${d.rate ? ` · ${formatBytes(d.rate, locale)}/s` : ""}${seconds !== null ? ` · ${formatWait(seconds)} ${t.left}` : ""}`
      : d.state === "done"
        ? formatBytes(d.size, locale)
        : d.state === "failed"
          ? (d.error ?? t.failed)
          : `${formatBytes(d.received, locale)} ${t.of} ${formatBytes(d.size, locale)}`;
  const ink = d.state === "failed" ? "var(--destructive)" : d.state === "paused" || d.state === "queued" ? "var(--muted-foreground)" : "var(--primary)";

  return (
    <li
      className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 bg-[var(--surface-1,var(--card))] px-3 py-3 first:rounded-t-[11px] last:rounded-b-[11px] sm:px-4"
      data-state={d.state}
    >
      <span
        aria-hidden="true"
        className="relative grid h-11 w-9 place-items-end justify-center rounded-[5px] bg-[var(--surface-2,var(--muted))] pb-1.5 font-mono text-[9px] font-semibold tracking-[0.04em] text-muted-foreground"
      >
        <span className="absolute top-0 right-0 size-2.5 rounded-bl-[3px] bg-[var(--surface-3,var(--border))]" />
        {kind}
      </span>
      <div className="min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="truncate text-[14px] font-medium">{d.name}</span>
          {d.state === "done" ? <Rosette size={14} className="translate-y-0.5" /> : null}
          {d.state !== "running" && d.state !== "done" ? (
            <span className="shrink-0 font-mono text-[10px] tracking-[0.06em] uppercase" style={{ color: d.state === "failed" ? "var(--destructive)" : undefined }}>
              {d.state === "queued" ? t.queued : d.state === "paused" ? t.paused : t.failed}
            </span>
          ) : null}
        </div>
        <div
          role="progressbar"
          aria-label={d.name}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-valuetext={d.state === "done" ? t.done : `${pct} %`}
          className="mt-2 grid h-2 gap-[2px]"
          style={{ gridTemplateColumns: `repeat(${CELLS}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: CELLS }, (_, i) => (
            <span
              key={i}
              className="rounded-[1px] transition-colors duration-300 motion-reduce:transition-none"
              style={{ backgroundColor: i < filled ? ink : "color-mix(in srgb, var(--foreground) 10%, transparent)" }}
            />
          ))}
        </div>
        <p className="mt-1.5 truncate font-mono text-[11px] text-muted-foreground tabular-nums">{status}</p>
      </div>
      <div className="flex items-center gap-1 self-start">
        {d.state === "running" || d.state === "queued" ? (
          <Action label={`${t.pause} : ${d.name}`} icon="pause" onClick={() => on.onPause?.(d.id)} hidden={!on.onPause || d.state === "queued"} />
        ) : null}
        {d.state === "paused" ? <Action label={`${t.resume} : ${d.name}`} icon="play" onClick={() => on.onResume?.(d.id)} hidden={!on.onResume} /> : null}
        {d.state === "failed" ? <Action label={`${t.retry} : ${d.name}`} icon="retry" onClick={() => on.onRetry?.(d.id)} hidden={!on.onRetry} /> : null}
        {d.state === "done" ? (
          on.onOpen ? (
            <button
              type="button"
              onClick={() => on.onOpen?.(d.id)}
              className={cn("h-8 rounded-md px-2.5 text-[12.5px] font-medium hover:bg-[var(--surface-2,var(--muted))]", FOCUS)}
            >
              {t.open}
            </button>
          ) : null
        ) : (
          <Action label={`${t.cancel} : ${d.name}`} icon="cross" onClick={() => on.onCancel?.(d.id)} hidden={!on.onCancel} />
        )}
      </div>
    </li>
  );
}

const PATHS = {
  pause: "M6 4v8M10 4v8",
  play: "M5.5 3.8v8.4L12 8z",
  cross: "M4.5 4.5l7 7M11.5 4.5l-7 7",
  retry: "M12.5 8a4.5 4.5 0 1 1-1.3-3.2M12.5 3v2.6H9.9",
};

function Action({ label, icon, onClick, hidden }: { label: string; icon: keyof typeof PATHS; onClick: () => void; hidden?: boolean }) {
  if (hidden) return null;
  return (
    <button
      type="button"
      aria-label={label}
      title={label.split(" : ")[0]}
      onClick={onClick}
      className={cn("grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground", FOCUS)}
    >
      <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
        <path d={PATHS[icon]} fill={icon === "play" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
