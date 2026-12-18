/*
 * The workspace's API keys: one dense row each (name and visible prefix, permissions, status,
 * last use, expiry) with Rotate and Revoke on a key that works.
 *
 * Create asks for a name, the permissions (nothing ticked to start with: each one is chosen
 * knowingly, the sensitive ones marked) and an optional end. The secret is shown once, in a
 * dialog above the list, with Copy and a plain warning; it lives in that dialog's state only
 * and is dropped when it closes. Rotate creates the successor and lets the old key work for a
 * grace period, so a tool can switch without downtime. Revoke stops a key at once, behind a
 * confirmation. Real secrets come from your server (`onCreate`); without it, the browser
 * mints one with its CSPRNG for a demo.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/dahomey/checkbox";
import { generateSecret, maskSecret, relativeTime, shortDate, type AppLocale } from "@/components/dahomey/app/app-core";
import { CopyButton, DANGER, DANGER_GHOST, FIELD, Field, GHOST, Icon, LiveRegion, Modal, PILL, PRIMARY, Rosette, SECONDARY, tone, useControllableState, useNow } from "@/components/dahomey/app/app-ui";

export type ApiScope = { id: string; label: string; description?: string; sensitive?: boolean };
export type ApiKey = {
  id: string;
  name: string;
  /** What may be shown of the secret: `dh_live_a1b2…`. */
  prefix: string;
  scopes: string[];
  createdAt: Date | string | number;
  lastUsedAt?: Date | string | number | null;
  expiresAt?: Date | string | number | null;
  revokedAt?: Date | string | number | null;
};
export type NewApiKey = { name: string; scopes: string[]; expiresAt: number | null };

const DAY = 86_400_000;
const EXPIRY: { id: string; days: number | null; fr: string; en: string }[] = [
  { id: "never", days: null, fr: "Jamais", en: "Never" },
  { id: "30", days: 30, fr: "Dans 30 jours", en: "In 30 days" },
  { id: "90", days: 90, fr: "Dans 90 jours", en: "In 90 days" },
  { id: "365", days: 365, fr: "Dans un an", en: "In a year" },
];
const GRACE: { hours: number; fr: string; en: string }[] = [
  { hours: 0, fr: "Tout de suite", en: "Right away" },
  { hours: 24, fr: "Dans 24 heures", en: "In 24 hours" },
  { hours: 168, fr: "Dans 7 jours", en: "In 7 days" },
];

export type ApiKeysProps = {
  scopes: ApiScope[];
  keys?: ApiKey[];
  defaultKeys?: ApiKey[];
  onKeysChange?: (keys: ApiKey[]) => void;
  /** Mints the key on your server and answers its secret once. */
  onCreate?: (input: NewApiKey) => Promise<{ key: ApiKey; secret: string }>;
  onRevoke?: (key: ApiKey) => void | Promise<void>;
  /** Shortens the old key's life on your server when it is rotated with a grace period. */
  onRotate?: (oldKey: ApiKey, change: { expiresAt: number }) => void | Promise<void>;
  /** The start of a demo secret. */
  secretPrefix?: string;
  locale?: AppLocale;
  className?: string;
};

export function ApiKeys({ scopes, keys: value, defaultKeys = [], onKeysChange, onCreate, onRevoke, onRotate, secretPrefix = "dh_live", locale = "fr", className }: ApiKeysProps) {
  const fr = locale === "fr";
  const [keys, setKeys] = useControllableState(value, defaultKeys, onKeysChange);
  const [creating, setCreating] = React.useState(false);
  const [name, setName] = React.useState("");
  const [chosen, setChosen] = React.useState<string[]>([]);
  const [expiry, setExpiry] = React.useState("never");
  const [errors, setErrors] = React.useState<{ name?: string; scopes?: string }>({});
  const [busy, setBusy] = React.useState(false);
  const [revealed, setRevealed] = React.useState<{ name: string; secret: string } | null>(null);
  const [rotating, setRotating] = React.useState<ApiKey | null>(null);
  const [grace, setGrace] = React.useState(24);
  const [revoking, setRevoking] = React.useState<ApiKey | null>(null);
  const [message, setMessage] = React.useState("");
  const now = useNow();
  const id = React.useId();

  const scopeOf = (s: string) => scopes.find((x) => x.id === s);
  const live = (k: ApiKey) => !k.revokedAt && !(k.expiresAt && new Date(k.expiresAt).getTime() <= now);

  const mint = async (input: NewApiKey) => {
    if (onCreate) return onCreate(input);
    const secret = generateSecret(secretPrefix, 32);
    return { secret, key: { id: `key-${Date.now()}`, name: input.name, prefix: maskSecret(secret), scopes: input.scopes, createdAt: Date.now(), lastUsedAt: null, expiresAt: input.expiresAt } satisfies ApiKey };
  };

  const create = async () => {
    const e: typeof errors = {};
    if (!name.trim()) e.name = fr ? "Donne un nom que ton équipe reconnaîtra." : "Give it a name your team will recognise.";
    if (!chosen.length) e.scopes = fr ? "Choisis au moins une permission." : "Choose at least one permission.";
    setErrors(e);
    if (e.name || e.scopes) return;
    setBusy(true);
    try {
      const days = EXPIRY.find((x) => x.id === expiry)?.days;
      const { key, secret } = await mint({ name: name.trim(), scopes: scopes.filter((s) => chosen.includes(s.id)).map((s) => s.id), expiresAt: days ? Date.now() + days * DAY : null });
      setKeys([key, ...keys]);
      setCreating(false);
      setName("");
      setChosen([]);
      setExpiry("never");
      setRevealed({ name: key.name, secret });
    } finally {
      setBusy(false);
    }
  };

  const rotate = async () => {
    if (!rotating) return;
    setBusy(true);
    try {
      const { key, secret } = await mint({ name: rotating.name, scopes: rotating.scopes, expiresAt: rotating.expiresAt ? new Date(rotating.expiresAt).getTime() : null });
      const end = Date.now() + grace * 3_600_000;
      // The server must cut the old key too, before the list says so.
      if (grace) await onRotate?.(rotating, { expiresAt: end });
      else await onRevoke?.(rotating);
      setKeys([key, ...keys.map((k) => (k.id === rotating.id ? (grace ? { ...k, expiresAt: end } : { ...k, revokedAt: Date.now() }) : k))]);
      setRotating(null);
      setRevealed({ name: key.name, secret });
    } finally {
      setBusy(false);
    }
  };

  const status = (k: ApiKey) => {
    if (k.revokedAt) return { text: fr ? `Révoquée ${shortDate(k.revokedAt, locale)}` : `Revoked ${shortDate(k.revokedAt, locale)}`, color: "var(--muted-foreground)" };
    if (k.expiresAt) {
      const left = new Date(k.expiresAt).getTime() - now;
      if (left <= 0) return { text: fr ? "Expirée" : "Expired", color: "var(--muted-foreground)" };
      if (left < 8 * DAY) return { text: fr ? `Expire ${relativeTime(k.expiresAt, now, locale)}` : `Expires ${relativeTime(k.expiresAt, now, locale)}`, color: "var(--primary)" };
    }
    return { text: fr ? "Active" : "Active", color: "var(--brand-3)" };
  };

  return (
    <section data-slot="api-keys" aria-labelledby={`${id}-title`} className={cn("grid gap-3", className)}>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id={`${id}-title`} className="text-[15px] font-semibold tracking-[-0.01em]">
            {fr ? "Clés d'API" : "API keys"}
          </h2>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">{fr ? "Une clé par outil qui lit ou écrit tes données : un formulaire, une automatisation, ton CRM." : "One key per tool that reads or writes your data."}</p>
        </div>
        <button type="button" className={PRIMARY} onClick={() => setCreating(true)}>
          <Icon.plus className="size-3.5" />
          {fr ? "Créer une clé" : "Create key"}
        </button>
      </header>

      {keys.length === 0 ? (
        <div className="grid place-items-center gap-2 rounded-xl bg-surface-1 px-6 py-10 text-center">
          <span className="grid size-10 place-items-center rounded-full bg-surface-2 text-muted-foreground">
            <Icon.key />
          </span>
          <p className="text-[13.5px] font-medium">{fr ? "Aucune clé pour l'instant" : "No key yet"}</p>
          <p className="max-w-[44ch] text-[12.5px] text-muted-foreground">{fr ? "Crée une clé pour chaque outil qui doit parler à ton espace." : "Create one for each tool that should talk to your workspace."}</p>
        </div>
      ) : (
        <ul className="grid gap-px overflow-hidden rounded-xl bg-surface-1">
          {keys.map((k) => {
            const st = status(k);
            const working = live(k);
            return (
              <li key={k.id} className="flex flex-wrap items-start gap-x-4 gap-y-2.5 px-4 py-3.5">
                <div className="grid min-w-0 flex-1 basis-72 gap-1.5">
                  <p className={cn("flex min-w-0 items-center gap-2 text-[13.5px] font-medium", !working && "text-muted-foreground")}>
                    <span className="truncate">{k.name}</span>
                    <span className={cn(PILL, "shrink-0")} style={tone(st.color)}>
                      {st.text}
                    </span>
                  </p>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-muted-foreground">
                    <code className={cn("font-mono text-[11.5px]", working ? "text-foreground/80" : "line-through")}>{k.prefix}</code>
                    <span aria-hidden="true">·</span>
                    <span>{k.lastUsedAt ? (fr ? `Utilisée ${relativeTime(k.lastUsedAt, now, locale)}` : `Used ${relativeTime(k.lastUsedAt, now, locale)}`) : fr ? "Jamais utilisée" : "Never used"}</span>
                    <span aria-hidden="true">·</span>
                    <span>{fr ? `Créée le ${shortDate(k.createdAt, locale)}` : `Created ${shortDate(k.createdAt, locale)}`}</span>
                  </p>
                  <ul className="flex flex-wrap gap-1 pt-0.5" aria-label="Permissions">
                    {k.scopes.map((s) => {
                      const scope = scopeOf(s);
                      return (
                        <li key={s} title={scope?.description} className={cn(PILL, "font-mono text-[10.5px]")} style={scope?.sensitive ? tone("var(--primary)") : undefined}>
                          {s}
                        </li>
                      );
                    })}
                  </ul>
                </div>
                {working && (
                  <div className="flex gap-1">
                    <button type="button" className={GHOST} onClick={() => setRotating(k)} aria-label={fr ? `Renouveler ${k.name}` : `Rotate ${k.name}`}>
                      <Icon.refresh className="size-3.5" />
                      {fr ? "Renouveler" : "Rotate"}
                    </button>
                    <button type="button" className={DANGER_GHOST} onClick={() => setRevoking(k)} aria-label={fr ? `Révoquer ${k.name}` : `Revoke ${k.name}`}>
                      {fr ? "Révoquer" : "Revoke"}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <LiveRegion message={message} />

      <Modal
        open={creating}
        onOpenChange={(o) => {
          setCreating(o);
          if (!o) setErrors({});
        }}
        size="md"
        title={fr ? "Créer une clé d'API" : "Create an API key"}
        description={fr ? "Pour un seul outil : Zapier, Make, ton CRM ou ton propre code." : "For one tool: Zapier, Make, your CRM or your own code."}
        footer={
          <>
            <button type="button" className={SECONDARY} onClick={() => setCreating(false)}>
              {fr ? "Annuler" : "Cancel"}
            </button>
            <button type="button" className={PRIMARY} onClick={() => void create()} disabled={busy}>
              {fr ? "Créer la clé" : "Create the key"}
            </button>
          </>
        }
      >
        <div className="grid gap-5">
          <Field id={`${id}-name`} label={fr ? "Nom" : "Name"} hint={fr ? "Comment ton équipe la reconnaîtra, par exemple « Zapier, formulaire du site »." : "How your team will recognise it."} error={errors.name}>
            <input id={`${id}-name`} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} autoComplete="off" aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? `${id}-name-error` : `${id}-name-hint`} className={FIELD} />
          </Field>
          <fieldset className="grid gap-1.5" aria-describedby={errors.scopes ? `${id}-scopes-error` : undefined}>
            <legend className="mb-1.5 flex w-full items-center justify-between text-[13px] font-medium">
              {fr ? "Permissions" : "Permissions"}
              <span className="font-mono text-[11.5px] font-normal text-muted-foreground tabular-nums">{chosen.length ? (fr ? `${chosen.length} choisie${chosen.length > 1 ? "s" : ""}` : `${chosen.length} chosen`) : fr ? "Aucune pour l'instant" : "None yet"}</span>
            </legend>
            {scopes.map((s) => (
              <label key={s.id} className="flex cursor-pointer items-start gap-3 rounded-lg bg-surface-2/50 p-3 transition-colors hover:bg-surface-2">
                <Checkbox checked={chosen.includes(s.id)} onCheckedChange={(v) => setChosen(v ? [...chosen, s.id] : chosen.filter((x) => x !== s.id))} className="mt-px" />
                <span className="grid gap-0.5">
                  <span className="flex items-center gap-2 text-[13px] font-medium">
                    {s.label}
                    <code className="font-mono text-[10.5px] font-normal text-muted-foreground">{s.id}</code>
                    {s.sensitive && (
                      <span className={PILL} style={tone("var(--primary)")}>
                        {fr ? "Sensible" : "Sensitive"}
                      </span>
                    )}
                  </span>
                  {s.description && <span className="text-[12px] leading-relaxed text-muted-foreground">{s.description}</span>}
                </span>
              </label>
            ))}
            {errors.scopes && (
              <p id={`${id}-scopes-error`} role="alert" className="text-[12px] text-[color-mix(in_oklab,var(--destructive),var(--foreground)_25%)]">
                {errors.scopes}
              </p>
            )}
          </fieldset>
          <Field id={`${id}-expiry`} label={fr ? "Fin de validité" : "Expires"} optional={fr ? "facultatif" : "optional"}>
            <select id={`${id}-expiry`} value={expiry} onChange={(e) => setExpiry(e.target.value)} className={cn(FIELD, "w-52")}>
              {EXPIRY.map((x) => (
                <option key={x.id} value={x.id}>
                  {fr ? x.fr : x.en}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </Modal>

      <Modal
        open={revealed !== null}
        onOpenChange={(o) => !o && setRevealed(null)}
        size="md"
        title={fr ? "Copie ta clé maintenant" : "Copy your key now"}
        description={revealed?.name}
        footer={
          <button type="button" className={PRIMARY} onClick={() => setRevealed(null)}>
            {fr ? "C'est noté" : "I have stored it"}
          </button>
        }
      >
        {revealed && (
          <div className="grid gap-3">
            <div className="flex items-center gap-2 rounded-lg bg-surface-2 p-2 pl-3">
              <code data-secret="" className="min-w-0 flex-1 font-mono text-[12.5px] break-all text-foreground select-all">
                {revealed.secret}
              </code>
              <CopyButton text={revealed.secret} label={fr ? "Copier" : "Copy"} copiedLabel={fr ? "Copiée" : "Copied"} onCopied={() => setMessage(fr ? "Clé copiée" : "Key copied")} />
            </div>
            <p className="flex items-start gap-2 text-[12.5px] leading-relaxed text-pretty text-muted-foreground">
              <Icon.warning className="mt-0.5 size-3.5 shrink-0 text-primary" />
              {fr ? "Tu ne la reverras plus : seule son empreinte est gardée. Range-la là où ton outil garde ses secrets." : "You will not see it again: only its hash is kept. Store it where your tool keeps its secrets."}
            </p>
          </div>
        )}
      </Modal>

      <Modal
        open={rotating !== null}
        onOpenChange={(o) => !o && setRotating(null)}
        size="sm"
        title={fr ? `Renouveler « ${rotating?.name ?? ""} »` : `Rotate “${rotating?.name ?? ""}”`}
        description={fr ? "Une nouvelle clé est créée avec les mêmes permissions. Choisis quand l'ancienne s'arrête, le temps de mettre la nouvelle dans ton outil." : "A new key is created with the same permissions. Choose when the old one stops."}
        footer={
          <>
            <button type="button" className={SECONDARY} onClick={() => setRotating(null)}>
              {fr ? "Annuler" : "Cancel"}
            </button>
            <button type="button" className={PRIMARY} disabled={busy} onClick={() => void rotate()}>
              {fr ? "Renouveler" : "Rotate"}
            </button>
          </>
        }
      >
        <fieldset className="grid gap-1.5">
          <legend className="mb-1.5 text-[13px] font-medium">{fr ? "L'ancienne clé s'arrête" : "The old key stops"}</legend>
          {GRACE.map((g) => (
            <label key={g.hours} className={cn("flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring", grace === g.hours ? "bg-surface-3" : "bg-surface-2/60 hover:bg-surface-2")}>
              <input type="radio" name={`${id}-grace`} checked={grace === g.hours} onChange={() => setGrace(g.hours)} className="sr-only" />
              <span aria-hidden="true" className="grid size-4 place-items-center">{grace === g.hours ? <Rosette size={16} /> : <span className="size-3.5 rounded-full bg-surface-3" />}</span>
              {fr ? g.fr : g.en}
            </label>
          ))}
        </fieldset>
      </Modal>

      <Modal
        open={revoking !== null}
        onOpenChange={(o) => !o && setRevoking(null)}
        role="alertdialog"
        size="sm"
        title={fr ? `Révoquer « ${revoking?.name ?? ""} » ?` : `Revoke “${revoking?.name ?? ""}”?`}
        description={fr ? "Elle s'arrête tout de suite : chaque appel qui l'utilise sera refusé. Ce n'est pas réversible." : "It stops at once: every call using it will be refused. This cannot be undone."}
        footer={
          <>
            <button type="button" className={SECONDARY} onClick={() => setRevoking(null)}>
              {fr ? "Annuler" : "Cancel"}
            </button>
            <button
              type="button"
              className={DANGER}
              onClick={() => {
                if (!revoking) return;
                setKeys(keys.map((k) => (k.id === revoking.id ? { ...k, revokedAt: Date.now() } : k)));
                onRevoke?.(revoking);
                setMessage(fr ? `Clé « ${revoking.name} » révoquée` : `Key “${revoking.name}” revoked`);
                setRevoking(null);
              }}
            >
              {fr ? "Révoquer la clé" : "Revoke the key"}
            </button>
          </>
        }
      />
    </section>
  );
}
