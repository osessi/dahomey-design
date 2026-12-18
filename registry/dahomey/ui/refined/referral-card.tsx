"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, Initials, Rosette } from "@/components/dahomey/refined/refined-ui";

export type Referral = { name: string; status: "invited" | "joined" | "rewarded"; date?: string };

const noop = () => () => {};

const TEXT = {
  fr: {
    link: "Ton lien d'invitation",
    copy: "Copier",
    copied: "Copié",
    copiedLong: "Lien copié dans le presse-papiers",
    share: "Partager",
    mail: "Par e-mail",
    message: "Par message",
    steps: ["Tu partages ton lien", "Ton invité s'inscrit", "Vous recevez chacun"],
    invited: "Invités",
    joined: "Inscrits",
    earned: "Gagné",
    list: "Tes invitations",
    status: { invited: "Invité", joined: "Inscrit", rewarded: "Récompensé" },
    mailSubject: "Une invitation pour toi",
  },
  en: {
    link: "Your invite link",
    copy: "Copy",
    copied: "Copied",
    copiedLong: "Link copied to the clipboard",
    share: "Share",
    mail: "By e-mail",
    message: "By message",
    steps: ["You share your link", "Your guest signs up", "You each receive"],
    invited: "Invited",
    joined: "Joined",
    earned: "Earned",
    list: "Your invites",
    status: { invited: "Invited", joined: "Joined", rewarded: "Rewarded" },
    mailSubject: "An invite for you",
  },
};

/**
 * Inviting people: what both sides get, the three steps, the personal link with a copy button
 * (it says so when it worked) and share links (e-mail, a messaging link, the system share sheet
 * when there is one), the counts so far and the invites with their status.
 */
export function ReferralCard({
  link,
  reward,
  message,
  messageHref,
  referrals = [],
  earned,
  locale = "fr",
  className,
}: {
  link: string;
  /** What each side gets: « un mois offert ». */
  reward: string;
  /** The text that goes with the link when shared. */
  message: string;
  /** A messaging link builder: (text) => `https://wa.me/?text=${text}`. */
  messageHref?: (encoded: string) => string;
  referrals?: Referral[];
  /** What was earned so far, already formatted: « 3 mois ». */
  earned?: string;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const [copied, setCopied] = React.useState(false);
  const id = React.useId();
  const canShare = React.useSyncExternalStore(
    noop,
    () => typeof navigator !== "undefined" && typeof navigator.share === "function",
    () => false,
  );
  React.useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const field = document.getElementById(`${id}-l`) as HTMLInputElement | null;
      field?.select();
    }
    setCopied(true);
  };

  const text = encodeURIComponent(`${message} ${link}`);
  const joined = referrals.filter((r) => r.status !== "invited").length;
  const action = cn(
    "flex h-9 items-center gap-2 rounded-lg px-3 text-[13px] font-medium shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] hover:bg-[var(--surface-2,var(--muted))]",
    FOCUS,
  );

  return (
    <div
      className={cn(
        "grid w-full max-w-[520px] gap-5 rounded-xl bg-[var(--surface-1,var(--card))] p-5 text-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]",
        className,
      )}
    >
      <ol className="grid grid-cols-3 gap-2">
        {t.steps.map((s, i) => (
          <li key={s} className="grid content-start gap-1.5">
            <span className="flex items-center gap-2">
              <span className="grid size-6 shrink-0 place-items-center rounded-full font-mono text-[11px] font-semibold shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_22%,transparent)]">
                {i + 1}
              </span>
              {i < 2 ? <span aria-hidden="true" className="h-px flex-1 bg-[color-mix(in_srgb,var(--foreground)_14%,transparent)]" /> : null}
            </span>
            <span className="text-[12.5px] leading-snug text-muted-foreground">
              {s}
              {i === 2 ? <span className="block font-medium text-foreground">{reward}</span> : null}
            </span>
          </li>
        ))}
      </ol>

      <div className="grid gap-2">
        <label htmlFor={`${id}-l`} className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">
          {t.link}
        </label>
        <div className="flex items-center gap-1 rounded-lg bg-[var(--surface-2,var(--muted))] py-1 pr-1 pl-3">
          <input id={`${id}-l`} readOnly value={link} onFocus={(e) => e.currentTarget.select()} className="min-w-0 flex-1 bg-transparent font-mono text-[12.5px] outline-none" />
          <button
            type="button"
            onClick={copy}
            className={cn(
              "flex h-8 shrink-0 items-center gap-1.5 rounded-md px-3 text-[12.5px] font-medium",
              copied ? "text-foreground" : "bg-primary text-primary-foreground hover:opacity-90",
              FOCUS,
            )}
          >
            {copied ? <Rosette size={13} /> : null}
            {copied ? t.copied : t.copy}
          </button>
        </div>
        <p className="sr-only" aria-live="polite">
          {copied ? t.copiedLong : ""}
        </p>
        <div className="flex flex-wrap gap-2">
          <a href={`mailto:?subject=${encodeURIComponent(t.mailSubject)}&body=${text}`} className={action}>
            {t.mail}
          </a>
          {messageHref ? (
            <a href={messageHref(text)} target="_blank" rel="noopener noreferrer" className={action}>
              {t.message}
            </a>
          ) : null}
          {canShare ? (
            <button type="button" onClick={() => navigator.share({ text: message, url: link }).catch(() => {})} className={action}>
              {t.share}
            </button>
          ) : null}
        </div>
      </div>

      <dl className="grid grid-cols-3 border-y border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] py-3">
        {[
          [t.invited, String(referrals.length)],
          [t.joined, String(joined)],
          [t.earned, earned ?? "—"],
        ].map(([k, v], i) => (
          <div key={k} className={cn("grid gap-0.5", i > 0 && "border-l border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] pl-4")}>
            <dt className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">{k}</dt>
            <dd className="text-[18px] font-semibold tracking-[-0.02em] tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>

      {referrals.length ? (
        <div>
          <p className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">{t.list}</p>
          <ul className="mt-2 grid grid-cols-[minmax(0,1fr)]">
            {referrals.map((r) => (
              <li key={r.name} className="flex items-center gap-3 py-1.5 text-[13px]">
                <Initials name={r.name} size={26} />
                <span className="min-w-0 flex-1 truncate">{r.name}</span>
                {r.date ? <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">{r.date}</span> : null}
                <span className={cn("flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.06em] uppercase", r.status === "invited" ? "text-muted-foreground" : "text-foreground")}>
                  {r.status === "rewarded" ? (
                    <Rosette size={12} />
                  ) : (
                    <span aria-hidden="true" className={cn("size-1.5 rounded-full", r.status === "joined" ? "bg-[var(--brand-3)]" : "shadow-[inset_0_0_0_1px_currentColor]")} />
                  )}
                  {t.status[r.status]}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
