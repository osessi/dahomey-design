"use client";

/*
 * After signing in, when one address belongs to several organisations: the list to choose
 * the one to open, the last one used first if you say which, a way to create a new one and
 * to switch account. The row being opened shows the loader; the others wait.
 */
import * as React from "react";
import { FaLoader } from "@/components/dahomey/fa-loader";
import { cn } from "@/lib/utils";
import { AuthHeader, AuthIcon, AuthLink, OrgMark, authCopy, runAuth, useAuthPulse, type AuthLocale, type AuthResult } from "./auth-core";
import { FormError } from "./form-error";

export type OrgChoice = {
  id: string;
  name: string;
  /** A real logo URL; initials otherwise. */
  logo?: string;
  /** Your role there, in words. */
  role?: string;
  /** A second line: members, plan, address. */
  detail?: string;
};

export type OrgPickerProps = {
  organisations: OrgChoice[];
  /** Opens the organisation. */
  onPick?: (id: string) => Promise<AuthResult> | AuthResult;
  /** Shows « Créer une organisation » at the end. */
  onCreate?: () => void;
  /** The signed-in address, with « Changer de compte ». */
  email?: string;
  onSwitchAccount?: () => void;
  /** The organisation opened last time: listed first and marked. */
  lastUsedId?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  locale?: AuthLocale;
  className?: string;
};

const COPY = {
  fr: {
    title: "Choisir une organisation",
    description: "Votre adresse est rattachée à plusieurs organisations. Laquelle voulez-vous ouvrir ?",
    last: "Dernière ouverte",
    create: "Créer une organisation",
    as: (e: string) => <>Connecté avec <span className="text-foreground">{e}</span></>,
    switch: "Changer de compte",
    opening: (n: string) => `Ouverture de ${n}`,
  },
  en: {
    title: "Choose an organisation",
    description: "Your address belongs to several organisations. Which one do you want to open?",
    last: "Last opened",
    create: "Create an organisation",
    as: (e: string) => <>Signed in as <span className="text-foreground">{e}</span></>,
    switch: "Switch account",
    opening: (n: string) => `Opening ${n}`,
  },
};

const ROW =
  "group flex w-full cursor-pointer items-center gap-3.5 rounded-xl bg-muted/60 p-3 text-start transition-colors duration-150 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-55 disabled:hover:bg-muted/60 motion-reduce:transition-none";

export function OrgPicker({ organisations, onPick, onCreate, email, onSwitchAccount, lastUsedId, title, description, locale = "fr", className }: OrgPickerProps) {
  const t = authCopy(locale);
  const c = COPY[locale === "en" ? "en" : "fr"];
  const { pulse } = useAuthPulse();
  const [pending, setPending] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const ordered = React.useMemo(() => {
    const last = organisations.find((o) => o.id === lastUsedId);
    return last ? [last, ...organisations.filter((o) => o !== last)] : organisations;
  }, [organisations, lastUsedId]);

  const pick = async (id: string) => {
    if (pending) return;
    pulse();
    setPending(id);
    setError(null);
    const message = await runAuth(onPick && (() => onPick(id)), t.errors.generic);
    setPending(null);
    if (message) setError(message);
  };

  return (
    <div className={cn("grid gap-6", className)} data-slot="org-picker">
      <AuthHeader title={title ?? c.title} description={description ?? c.description} />
      <ul className="grid gap-2" aria-busy={pending ? true : undefined}>
        {ordered.map((o) => {
          const busy = pending === o.id;
          return (
            <li key={o.id}>
              <button type="button" className={ROW} onClick={() => void pick(o.id)} disabled={pending !== null && !busy} aria-busy={busy || undefined}>
                <OrgMark name={o.name} logo={o.logo} className="size-10 text-[14px]" />
                <span className="grid min-w-0 flex-1 gap-0.5">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-[14px] font-semibold text-foreground">{o.name}</span>
                    {o.id === lastUsedId && <span className="shrink-0 rounded-sm bg-background/70 px-1.5 py-px text-[11px] text-muted-foreground">{c.last}</span>}
                  </span>
                  {(o.role || o.detail) && <span className="truncate text-[12.5px] text-muted-foreground">{[o.role, o.detail].filter(Boolean).join(" · ")}</span>}
                </span>
                {busy ? (
                  <FaLoader size="sm" label={c.opening(o.name)} />
                ) : (
                  <AuthIcon.ArrowRight className="text-muted-foreground transition-transform group-hover:translate-x-0.5 group-disabled:translate-x-0 motion-reduce:transition-none" />
                )}
              </button>
            </li>
          );
        })}
        {onCreate && (
          <li>
            <button type="button" className={cn(ROW, "bg-transparent hover:bg-muted/60")} onClick={onCreate} disabled={pending !== null}>
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground" aria-hidden="true">
                <AuthIcon.Plus />
              </span>
              <span className="flex-1 text-[14px] font-medium text-foreground">{c.create}</span>
            </button>
          </li>
        )}
      </ul>
      <FormError message={error} />
      {email && (
        <p className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted-foreground">
          <span>{c.as(email)}</span>
          {onSwitchAccount && <AuthLink onClick={onSwitchAccount}>{c.switch}</AuthLink>}
        </p>
      )}
    </div>
  );
}
