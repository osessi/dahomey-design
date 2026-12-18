"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { allOf, type ConsentChoice, type ConsentOptions, type ConsentRecord, noneOf, readConsent, serializeConsent, SIX_MONTHS } from "@/components/dahomey/sections/consent-core";
import { BUTTON, Eyebrow } from "@/components/dahomey/sections/section-ui";

/**
 * Cookie consent: a compact banner until the visitor chooses, and a preferences dialog that any
 * link to `#cookie-settings` reopens (a footer's « Cookies », the privacy page), or
 * `openCookieSettings()`. « Tout refuser » sits beside « Tout accepter » with the same size and
 * weight (CNIL guidance). Global Privacy Control is honoured: the banner says so and optional
 * categories start off. The choice lives in one first-party cookie, for six months by default.
 * Anything optional waits for `useConsent(...).has("analytics")`.
 */

export type ConsentCategory = { id: string; title: string; description: string };

export type CookieConsentProps = {
  categories: ConsentCategory[];
  /** What the necessary storage does; shown locked on. */
  necessary?: string;
  /** Cookie name. Default « dh_consent ». */
  name?: string;
  /** Raise it when the categories change. */
  version?: number;
  /** Seconds a choice is kept. Six months by default. */
  maxAge?: number;
  privacyHref?: string;
  message?: string;
  /** "fixed" sits at the bottom of the window; "contained" at the bottom of its positioned parent (demos). */
  position?: "fixed" | "contained";
  className?: string;
};

export const COOKIE_SETTINGS_HASH = "#cookie-settings";
const OPEN_EVENT = "dahomey:cookie-settings";

/** Opens the preferences from anywhere on the page. */
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

const listeners = new Set<() => void>();
const cache = new Map<string, ConsentRecord | null>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

function optionsOf(name: string, version: number, maxAge: number, categories: readonly string[]): ConsentOptions {
  return { name, version, maxAge, categories };
}

/** The current choice, shared by every reader. `has(id)` is false until the visitor says yes. */
export function useConsent({ name = "dh_consent", version = 1, maxAge = SIX_MONTHS, categories }: { name?: string; version?: number; maxAge?: number; categories: readonly string[] }) {
  const key = `${name}|${version}|${categories.join(",")}`;
  const options = useMemo(() => optionsOf(name, version, maxAge, categories), [key, maxAge]); // eslint-disable-line react-hooks/exhaustive-deps
  const record = useSyncExternalStore(
    subscribe,
    () => {
      if (!cache.has(key)) cache.set(key, readConsent(document.cookie, options, new Date()));
      return cache.get(key) ?? null;
    },
    () => undefined,
  );
  return {
    /** False on the server and the first paint, before the cookie is read. */
    ready: record !== undefined,
    record: record ?? null,
    has: (id: string) => record?.choice[id] === true,
    save(choice: ConsentChoice) {
      const secure = window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${name}=${serializeConsent(choice, options, new Date())}; Max-Age=${maxAge}; Path=/; SameSite=Lax${secure}`;
      cache.delete(key);
      listeners.forEach((fn) => fn());
    },
    /** Forgets the choice: the banner shows again. */
    reset() {
      document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
      cache.delete(key);
      listeners.forEach((fn) => fn());
    },
  };
}

function Toggle({ checked, locked = false, onChange, labelledBy, describedBy }: { checked: boolean; locked?: boolean; onChange?: (v: boolean) => void; labelledBy: string; describedBy: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-disabled={locked || undefined}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onClick={() => !locked && onChange?.(!checked)}
      className={cn(
        "relative h-[22px] w-[40px] shrink-0 rounded-full transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-1,var(--card))] focus-visible:outline-none motion-reduce:transition-none",
        checked ? "bg-primary" : "bg-[color-mix(in_srgb,var(--foreground)_16%,transparent)]",
        locked ? "cursor-not-allowed opacity-70" : "cursor-pointer",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-[3px] left-[3px] size-4 rounded-full transition-transform duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
          checked ? "translate-x-[18px] bg-primary-foreground" : "bg-background",
        )}
      />
    </button>
  );
}

function Row({ title, description, checked, locked, onChange }: { title: string; description: string; checked: boolean; locked?: boolean; onChange?: (v: boolean) => void }) {
  const id = useId();
  return (
    <li className="flex items-start justify-between gap-4 rounded-lg bg-[var(--surface-2,var(--muted))] px-4 py-3.5">
      <div className="grid gap-1">
        <p id={`${id}-t`} className="text-[14.5px] font-semibold tracking-[-0.01em]">
          {title}
          {locked ? <span className="ml-2 font-mono text-[10.5px] font-normal tracking-[0.08em] text-primary uppercase">Toujours actif</span> : null}
        </p>
        <p id={`${id}-d`} className="text-[13px] leading-snug text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="pt-0.5">
        <Toggle checked={checked} locked={locked} onChange={onChange} labelledBy={`${id}-t`} describedBy={`${id}-d`} />
      </div>
    </li>
  );
}

export function CookieConsent({
  categories,
  necessary = "Retient ce choix et vos préférences d'affichage, et protège les formulaires des robots.",
  name = "dh_consent",
  version = 1,
  maxAge = SIX_MONTHS,
  privacyHref = "/confidentialite",
  message = "Ce site n'utilise que ce qui lui est nécessaire. La mesure d'audience et le marketing restent coupés sauf si vous les autorisez.",
  position = "fixed",
  className,
}: CookieConsentProps) {
  const ids = categories.map((c) => c.id);
  const consent = useConsent({ name, version, maxAge, categories: ids });
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ConsentChoice>(() => noneOf(ids));
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Read once the cookie is (client only), so the server and the first paint agree.
  const gpc = consent.ready && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

  const record = consent.record;
  useEffect(() => {
    const show = () => {
      setDraft(record?.choice ?? noneOf(ids));
      setOpen(true);
    };
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (link?.getAttribute("href") !== COOKIE_SETTINGS_HASH) return;
      e.preventDefault();
      show();
    };
    if (window.location.hash === COOKIE_SETTINGS_HASH) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      show();
    }
    document.addEventListener("click", onClick);
    window.addEventListener(OPEN_EVENT, show);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener(OPEN_EVENT, show);
    };
  }, [record]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  function choose(choice: ConsentChoice) {
    consent.save(choice);
    setOpen(false);
  }

  const gpcLine = "Le signal de confidentialité de votre navigateur (GPC) est respecté.";
  const bannerVisible = consent.ready && consent.record === null && !open;
  const decided = record ? new Date(record.decidedAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : null;

  return (
    <>
      {bannerVisible ? (
        <section
          aria-label="Consentement aux cookies"
          data-testid="cookie-banner"
          className={cn("dh-cc-in z-[60] mx-auto max-w-[640px]", position === "fixed" ? "fixed inset-x-4 bottom-4 sm:bottom-6" : "absolute inset-x-4 bottom-4", className)}
        >
          <div className="grid gap-3 rounded-xl bg-[var(--surface-1,var(--card))] px-4 py-3.5 shadow-[0_24px_60px_-28px_rgb(13_14_11/0.55)] sm:px-5 sm:py-4">
            <Eyebrow className="hidden sm:flex">Cookies</Eyebrow>
            <p className="text-[13px] leading-snug sm:text-[13.5px]">
              {message}{" "}
              <a href={privacyHref} className="text-muted-foreground underline underline-offset-2 hover:text-foreground">
                Politique de confidentialité
              </a>
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              {gpc ? <p className="font-mono text-[11px] text-primary">{gpcLine}</p> : <span aria-hidden="true" className="hidden sm:block" />}
              <div className="grid grid-cols-3 gap-1.5 sm:flex sm:shrink-0">
                <button type="button" className={cn(BUTTON.base, BUTTON.quiet, "h-9 px-3 text-[13px]")} onClick={() => { setDraft(noneOf(ids)); setOpen(true); }}>
                  Préférences
                </button>
                <button type="button" className={cn(BUTTON.base, BUTTON.ink, "h-9 px-3 text-[13px]")} onClick={() => choose(noneOf(ids))}>
                  Tout refuser
                </button>
                <button type="button" className={cn(BUTTON.base, BUTTON.ink, "h-9 px-3 text-[13px]")} onClick={() => choose(allOf(ids))}>
                  Tout accepter
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* A native modal: the page behind is inert, focus stays inside, Escape and the backdrop close it. */}
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        className="m-auto w-[calc(100%-32px)] max-w-[540px] bg-transparent p-0 text-foreground backdrop:bg-[rgb(13_14_11/0.6)]"
      >
        {open ? (
          <div className="dh-cc-pop max-h-[calc(100dvh-32px)] overflow-y-auto rounded-xl bg-[var(--surface-1,var(--card))] px-5 py-5 sm:px-7 sm:py-6">
            <div className="flex items-start justify-between gap-4">
              <Eyebrow>Préférences des cookies</Eyebrow>
              <button type="button" onClick={() => setOpen(false)} aria-label="Fermer les préférences" className="-mt-1.5 -mr-1.5 grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                <svg viewBox="0 0 14 14" className="size-3.5" aria-hidden="true">
                  <path d="M2 2l10 10M12 2 2 12" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </button>
            </div>
            <h2 id={titleId} className="mt-3 text-[22px] leading-tight font-semibold tracking-[-0.02em]">
              Choisissez ce que ce site peut utiliser
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">Le stockage strictement nécessaire fait fonctionner le site. Le reste reste coupé tant que vous ne l&apos;activez pas, et vous pouvez changer d&apos;avis à tout moment.</p>
            {gpc ? <p className="mt-3 font-mono text-[11.5px] text-primary">{gpcLine}</p> : null}
            <ul className="mt-5 grid gap-1.5">
              <Row title="Strictement nécessaire" description={necessary} checked locked />
              {categories.map((c) => (
                <Row key={c.id} title={c.title} description={c.description} checked={draft[c.id] === true} onChange={(v) => setDraft((d) => ({ ...d, [c.id]: v }))} />
              ))}
            </ul>
            <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:justify-end">
              <button type="button" className={cn(BUTTON.base, BUTTON.ink)} onClick={() => choose(noneOf(ids))}>
                Tout refuser
              </button>
              <button type="button" className={cn(BUTTON.base, BUTTON.ink)} onClick={() => choose(allOf(ids))}>
                Tout accepter
              </button>
              <button type="button" className={cn(BUTTON.base, BUTTON.primary, "col-span-2")} onClick={() => choose(draft)}>
                Enregistrer mes choix
              </button>
            </div>
            <p className="mt-4 font-mono text-[11px] text-muted-foreground">
              {decided ? `Enregistré le ${decided}, conservé six mois. ` : "Votre choix est conservé six mois. "}
              <a href={privacyHref} className="underline underline-offset-2 hover:text-foreground">
                Politique de confidentialité
              </a>
            </p>
          </div>
        ) : null}
      </dialog>
      <style>{`.dh-cc-in{animation:dh-cc-in .5s cubic-bezier(.2,.8,.2,1) both}@keyframes dh-cc-in{from{opacity:0;transform:translateY(14px)}}.dh-cc-pop{animation:dh-cc-pop .3s cubic-bezier(.2,.8,.2,1) both}@keyframes dh-cc-pop{from{opacity:0;transform:translateY(8px) scale(.98)}}@media (prefers-reduced-motion:reduce){.dh-cc-in,.dh-cc-pop{animation:none}}`}</style>
    </>
  );
}
