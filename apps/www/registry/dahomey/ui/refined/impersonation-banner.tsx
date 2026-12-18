"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { formatElapsed, spokenElapsed } from "@/components/dahomey/refined/refined-core";
import { FOCUS, Initials, useMounted } from "@/components/dahomey/refined/refined-ui";

const TEXT = {
  fr: { region: "Session d'assistance", acting: "Tu agis en tant que", since: "depuis", exit: "Revenir à mon compte", leaving: "Retour…", readonly: "Lecture seule" },
  en: { region: "Support session", acting: "You are acting as", since: "for", exit: "Back to my account", leaving: "Leaving…", readonly: "Read only" },
};

/**
 * The strip an admin sees while acting as someone else: who they are acting as (initials, name,
 * email, role), for how long, an optional read-only flag, and one clear way back. A hatched rule
 * in the warning tone sits on its top edge so it cannot be mistaken for the app's own chrome.
 * The clock ticks every second but is read out in words only when focused.
 */
export function ImpersonationBanner({
  user,
  startedAt,
  readOnly = false,
  onExit,
  locale = "fr",
  sticky = false,
  className,
}: {
  user: { name: string; email?: string; role?: string };
  /** When the session started (Date, ISO string or ms). */
  startedAt: Date | string | number;
  readOnly?: boolean;
  /** Ends the session; may return a promise (the button waits for it). */
  onExit: () => void | Promise<void>;
  locale?: "fr" | "en";
  sticky?: boolean;
  className?: string;
}) {
  const t = TEXT[locale];
  const start = new Date(startedAt).getTime();
  const mounted = useMounted();
  const [now, setNow] = React.useState(() => Date.now());
  const [leaving, setLeaving] = React.useState(false);

  React.useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // The clock is the visitor's: 0 on the server, then the real elapsed time.
  const elapsed = mounted ? Math.max(0, now - start) : 0;

  const exit = async () => {
    setLeaving(true);
    try {
      await onExit();
    } finally {
      setLeaving(false);
    }
  };

  return (
    <div
      role="region"
      aria-label={t.region}
      className={cn("@container relative z-40 w-full text-foreground", sticky && "sticky top-0", className)}
      style={{ backgroundColor: "color-mix(in oklab, var(--brand-2) 10%, var(--background))" }}
    >
      {/* The hatched rule: warning tone, a quiet stripe, never a glow. */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[3px]"
        style={{ backgroundImage: "repeating-linear-gradient(-45deg, var(--brand-2) 0 6px, transparent 6px 11px)" }}
      />
      <div className="mx-auto flex min-h-12 max-w-[1200px] flex-wrap items-center gap-x-4 gap-y-2 py-2.5 pr-2 pl-4 @2xl:flex-nowrap">
        <div className="flex min-w-0 flex-1 basis-[min(100%,380px)] items-center gap-3">
          <Initials name={user.name} size={28} />
          <p className="min-w-0 text-[13px] leading-tight">
            <span className="text-muted-foreground">{t.acting} </span>
            <span className="font-semibold">{user.name}</span>
            {user.role ? (
              <span className="ml-1.5 inline-flex translate-y-[-1px] items-center rounded-[4px] bg-[color-mix(in_oklab,var(--foreground)_8%,transparent)] px-1.5 font-mono text-[10px] leading-4 tracking-[0.06em] text-foreground uppercase">
                {user.role}
              </span>
            ) : null}
            {user.email ? <span className="mt-0.5 block truncate font-mono text-[11.5px] text-muted-foreground">{user.email}</span> : null}
          </p>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11.5px] whitespace-nowrap text-muted-foreground">
          {readOnly ? (
            <span className="inline-flex items-center gap-1.5">
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                <path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8s-2.4 4.5-6.5 4.5S1.5 8 1.5 8Z" fill="none" stroke="currentColor" strokeWidth="1.3" />
                <circle cx="8" cy="8" r="1.8" fill="currentColor" />
              </svg>
              {t.readonly}
            </span>
          ) : null}
          <span role="timer" tabIndex={0} aria-label={`${t.since} ${spokenElapsed(elapsed)}`} className={cn("inline-flex items-center gap-1.5 rounded-sm tabular-nums", FOCUS)}>
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[var(--brand-2)] motion-safe:animate-pulse" />
            <span aria-hidden="true">
              {t.since} {formatElapsed(elapsed)}
            </span>
          </span>
        </div>
        <button
          type="button"
          onClick={exit}
          disabled={leaving}
          className={cn(
            "ml-auto inline-flex h-8 shrink-0 items-center gap-2 rounded-md bg-foreground px-3 text-[12.5px] font-medium text-background transition-[opacity,scale] duration-150 hover:opacity-90 active:scale-[0.98] disabled:opacity-60 motion-reduce:transition-none",
            FOCUS,
          )}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
            <path d="M6.5 4 2.5 8l4 4M3 8h7.5a3 3 0 0 0 0-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {leaving ? t.leaving : t.exit}
        </button>
      </div>
    </div>
  );
}
