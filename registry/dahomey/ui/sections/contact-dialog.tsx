"use client";

import { type FormEvent, type ReactNode, useCallback, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { BUTTON, Eyebrow, Rosette, SectionIcon } from "@/components/dahomey/sections/section-ui";

/**
 * A contact form in a native modal <dialog>: the page behind is inert, focus stays inside and
 * goes back to the opener on close, Escape and the backdrop close it; a centred panel on wide
 * screens, a full-height sheet on phones. Every same-site link to `#contact` opens it, and so does
 * `openContactDialog()`. Errors wait for the first send, then follow the typing; the first wrong
 * field takes the focus. A hidden field catches bots. It says « sent » only when `onSubmit`
 * resolves, never otherwise, and keeps an unsent message for the next try.
 */

export type ContactValues = { firstName: string; lastName: string; email: string; phone: string; company: string; reason: string; message: string };
export type ContactField = keyof ContactValues;
/** What `onSubmit` may answer: nothing (sent), or errors to show. */
export type ContactResult = void | { fieldErrors?: Partial<Record<ContactField, string>>; message?: string };

export type ContactReason = { label: string; icon?: keyof typeof SectionIcon };

export type ContactDialogProps = {
  onSubmit: (values: ContactValues, meta: { elapsedMs: number; honeypot: string }) => Promise<ContactResult>;
  reasons?: ContactReason[];
  eyebrow?: string;
  title?: string;
  body?: string;
  consent?: ReactNode;
  /** The hash that opens it. Default « #contact ». */
  hash?: string;
  /** Longest message, in characters. */
  maxMessage?: number;
  /** A button that opens it, rendered in place. */
  trigger?: (open: () => void) => ReactNode;
};

const OPEN_EVENT = "dahomey:contact-open";

/** Opens the contact dialog from anywhere on the page. */
export function openContactDialog() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

const EMPTY: ContactValues = { firstName: "", lastName: "", email: "", phone: "", company: "", reason: "", message: "" };
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;
const ORDER: ContactField[] = ["firstName", "lastName", "email", "phone", "company", "reason", "message"];

const line = (s: string) => s.replace(/\s+/g, " ").trim();

/** The form's checks, in French. An empty record means it can go. */
export function checkContact(v: ContactValues, maxMessage = 2000): Partial<Record<ContactField, string>> {
  const e: Partial<Record<ContactField, string>> = {};
  if (line(v.firstName).length < 1) e.firstName = "Indiquez votre prénom.";
  if (line(v.lastName).length < 1) e.lastName = "Indiquez votre nom.";
  if (!EMAIL.test(line(v.email))) e.email = "Saisissez une adresse valide, par exemple nom@entreprise.fr.";
  const digits = v.phone.replace(/\D/g, "");
  if (v.phone.trim() !== "" && (digits.length < 8 || digits.length > 15 || /[^\d\s+().-]/.test(v.phone))) e.phone = "Ce numéro ne semble pas valide.";
  if (line(v.company).length < 2) e.company = "Indiquez votre entreprise.";
  if (v.reason === "") e.reason = "Choisissez un motif.";
  const message = v.message.trim();
  if (message.length < 10) e.message = "Écrivez au moins quelques mots (10 caractères).";
  else if (message.length > maxMessage) e.message = `${maxMessage} caractères au plus.`;
  return e;
}

function Cell({ id, label, hint, error, className, children }: { id: string; label: string; hint?: string; error?: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn("group/cell flex min-w-0 flex-col gap-1.5 rounded-lg bg-[var(--surface-2,var(--muted))] px-4 py-3 transition-[background-color,box-shadow] focus-within:bg-[var(--surface-3,var(--muted))] focus-within:shadow-[inset_0_0_0_1px_var(--ring)]", error && "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--destructive)_70%,transparent)]", className)}>
      <label htmlFor={id} className="flex items-baseline justify-between gap-2 font-mono text-[10.5px] font-medium tracking-[0.12em] text-muted-foreground uppercase group-focus-within/cell:text-primary">
        {label}
        {hint ? <span className="tracking-normal normal-case opacity-80">{hint}</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-[12.5px] leading-snug text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const INPUT = "w-full min-w-0 bg-transparent text-[15.5px] text-foreground outline-none placeholder:text-muted-foreground/70";

export function ContactDialog({
  onSubmit,
  reasons = [{ label: "Demander une démo", icon: "calendar" }, { label: "Question commerciale", icon: "question" }, { label: "Partenariat", icon: "handshake" }, { label: "Presse", icon: "news" }, { label: "Autre", icon: "dots" }],
  eyebrow = "Contact",
  title = "Écrivez-nous.",
  body = "Une personne de l'équipe vous répond, en général sous un jour ouvré.",
  consent = "Vos coordonnées servent seulement à vous répondre.",
  hash = "#contact",
  maxMessage = 2000,
  trigger,
}: ContactDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const first = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLButtonElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const opener = useRef<Element | null>(null);
  const openedAt = useRef(0);
  const uid = useId();
  const id = (f: ContactField) => `${uid}-${f}`;
  const [values, setValues] = useState<ContactValues>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>({});
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const open = useCallback(() => {
    const el = dialog.current;
    if (!el || el.open) return;
    opener.current = document.activeElement;
    openedAt.current = Date.now();
    el.showModal();
    document.documentElement.style.overflow = "hidden";
    window.requestAnimationFrame(() => first.current?.focus({ preventScroll: true }));
  }, []);

  useEffect(() => {
    const onHash = () => window.location.hash === hash && open();
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      const url = new URL(link.href, window.location.href);
      if (url.hash !== hash || url.origin !== window.location.origin) return;
      e.preventDefault();
      open();
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    window.addEventListener(OPEN_EVENT, open);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener(OPEN_EVENT, open);
      document.removeEventListener("click", onClick, true);
    };
  }, [open, hash]);

  useEffect(() => {
    if (sentTo !== null) done.current?.focus();
  }, [sentTo]);

  function onClose() {
    document.documentElement.style.overflow = "";
    if (window.location.hash === hash) window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    if (sentTo !== null) {
      setValues(EMPTY);
      setErrors({});
      setTried(false);
      setSentTo(null);
    }
    setNotice(null);
    const back = opener.current;
    opener.current = null;
    if (back instanceof HTMLElement && back.isConnected) back.focus({ preventScroll: true });
  }

  function set(field: ContactField, value: string) {
    const next = { ...values, [field]: value };
    setValues(next);
    if (tried) setErrors(checkContact(next, maxMessage));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    setNotice(null);
    setTried(true);
    const found = checkContact(values, maxMessage);
    setErrors(found);
    const wrong = ORDER.find((f) => found[f]);
    if (wrong) {
      const target = wrong === "reason" ? dialog.current?.querySelector<HTMLInputElement>(`input[name="${id("reason")}"]`) : document.getElementById(id(wrong));
      target?.focus();
      return;
    }
    setSending(true);
    try {
      const clean: ContactValues = { firstName: line(values.firstName), lastName: line(values.lastName), email: line(values.email).toLowerCase(), phone: line(values.phone), company: line(values.company), reason: values.reason, message: values.message.trim() };
      const result = await onSubmit(clean, { elapsedMs: Date.now() - openedAt.current, honeypot: honeypot.current?.value ?? "" });
      if (result && (result.fieldErrors || result.message)) {
        setErrors({ ...result.fieldErrors });
        setNotice(result.message ?? "Vérifiez les champs signalés.");
        return;
      }
      setSentTo(clean.firstName);
    } catch {
      setNotice("Le message n'est pas parti. Vérifiez votre connexion et réessayez : ce que vous avez écrit est gardé.");
    } finally {
      setSending(false);
    }
  }

  const describedBy = (f: ContactField, extra?: string) => [errors[f] ? `${id(f)}-error` : null, extra ?? null].filter(Boolean).join(" ") || undefined;
  const count = values.message.length;

  return (
    <>
      {trigger?.(openContactDialog)}
      <dialog
        ref={dialog}
        aria-labelledby={`${uid}-title`}
        onClose={onClose}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-foreground backdrop:bg-[rgb(13_14_11/0.6)] sm:m-auto sm:h-fit sm:max-h-[calc(100dvh-48px)] sm:w-[min(760px,calc(100vw-48px))]"
      >
        <div className="dh-cd-pop flex h-full flex-col overflow-y-auto overscroll-contain bg-[var(--surface-1,var(--card))] px-4 pt-5 pb-8 sm:rounded-xl sm:px-9 sm:pt-8 sm:pb-9">
          <header className="relative pb-6">
            <div className="min-w-0 pr-12">
              <Eyebrow>{eyebrow}</Eyebrow>
              <h2 id={`${uid}-title`} className="mt-2.5 text-[28px] leading-[1.05] font-light tracking-[-0.035em] sm:text-[38px]">
                {sentTo === null ? title : `Merci, ${sentTo}.`}
              </h2>
              {sentTo === null ? <p className="mt-2.5 max-w-[520px] text-[15px] leading-relaxed text-muted-foreground">{body}</p> : null}
            </div>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Fermer" className="absolute top-0 right-0 grid size-10 place-items-center rounded-md bg-[var(--surface-2,var(--muted))] text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              <SectionIcon.close />
            </button>
          </header>

          {sentTo !== null ? (
            <div role="status" className="grid justify-items-start gap-5">
              <div className="flex items-start gap-3">
                <Rosette size={26} className="mt-0.5" />
                <p className="text-[16px] leading-relaxed text-muted-foreground">Votre message est bien parti. Nous vous répondons à l&apos;adresse indiquée.</p>
              </div>
              <button ref={done} type="button" onClick={() => dialog.current?.close()} className={cn(BUTTON.base, BUTTON.quiet, "h-11 px-5")}>
                Fermer
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <div className="grid grid-cols-2 gap-1.5">
                <Cell id={id("firstName")} label="Prénom" error={errors.firstName}>
                  <input ref={first} id={id("firstName")} value={values.firstName} onChange={(e) => set("firstName", e.target.value)} autoComplete="given-name" maxLength={80} placeholder="Awa" aria-invalid={!!errors.firstName} aria-describedby={describedBy("firstName")} className={INPUT} />
                </Cell>
                <Cell id={id("lastName")} label="Nom" error={errors.lastName}>
                  <input id={id("lastName")} value={values.lastName} onChange={(e) => set("lastName", e.target.value)} autoComplete="family-name" maxLength={80} placeholder="Hounkpè" aria-invalid={!!errors.lastName} aria-describedby={describedBy("lastName")} className={INPUT} />
                </Cell>
                <Cell id={id("email")} label="E-mail" error={errors.email} className="col-span-2 sm:col-span-1">
                  <input id={id("email")} type="email" inputMode="email" value={values.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" spellCheck={false} maxLength={160} placeholder="awa@entreprise.fr" aria-invalid={!!errors.email} aria-describedby={describedBy("email")} className={INPUT} />
                </Cell>
                <Cell id={id("phone")} label="Téléphone" hint="facultatif" error={errors.phone} className="col-span-2 sm:col-span-1">
                  <input id={id("phone")} type="tel" inputMode="tel" value={values.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" maxLength={24} placeholder="+229 01 00 00 00 00" aria-invalid={!!errors.phone} aria-describedby={describedBy("phone")} className={INPUT} />
                </Cell>
                <Cell id={id("company")} label="Entreprise" error={errors.company} className="col-span-2">
                  <input id={id("company")} value={values.company} onChange={(e) => set("company", e.target.value)} autoComplete="organization" maxLength={120} placeholder="Nom de votre structure" aria-invalid={!!errors.company} aria-describedby={describedBy("company")} className={INPUT} />
                </Cell>
                <fieldset aria-describedby={describedBy("reason")} className={cn("group/cell col-span-2 rounded-lg bg-[var(--surface-2,var(--muted))] px-4 pt-3 pb-3.5", errors.reason && "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--destructive)_70%,transparent)]")}>
                  <legend className="float-left mb-2.5 w-full font-mono text-[10.5px] font-medium tracking-[0.12em] text-muted-foreground uppercase group-focus-within/cell:text-primary">Motif</legend>
                  <div className="clear-both flex flex-wrap gap-1.5">
                    {reasons.map((r) => {
                      const Glyph = r.icon ? SectionIcon[r.icon] : null;
                      const chosen = values.reason === r.label;
                      return (
                        <label
                          key={r.label}
                          className={cn(
                            "inline-flex h-9 cursor-pointer items-center gap-2 rounded-md px-3 text-[13.5px] font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                            chosen ? "bg-primary text-primary-foreground" : "bg-[var(--surface-3,var(--muted))] text-muted-foreground hover:text-foreground",
                          )}
                        >
                          <input type="radio" name={id("reason")} value={r.label} checked={chosen} onChange={() => set("reason", r.label)} className="sr-only" />
                          {Glyph ? <Glyph className="size-3.5" /> : null}
                          {r.label}
                        </label>
                      );
                    })}
                  </div>
                  {errors.reason ? (
                    <p id={`${id("reason")}-error`} className="mt-2 text-[12.5px] text-destructive">
                      {errors.reason}
                    </p>
                  ) : null}
                </fieldset>
                <Cell id={id("message")} label="Message" error={errors.message} className="col-span-2">
                  <textarea id={id("message")} value={values.message} onChange={(e) => set("message", e.target.value)} rows={4} maxLength={maxMessage} placeholder="Dites-nous ce dont vous avez besoin." aria-invalid={!!errors.message} aria-describedby={describedBy("message", `${id("message")}-count`)} className={cn(INPUT, "min-h-[104px] resize-none leading-relaxed")} />
                  <p id={`${id("message")}-count`} className={cn("self-end font-mono text-[11px] tabular-nums", count >= maxMessage ? "text-destructive" : count >= maxMessage - 100 ? "text-foreground" : "text-muted-foreground")}>
                    {count.toLocaleString("fr-FR")} / {maxMessage.toLocaleString("fr-FR")}
                  </p>
                </Cell>
              </div>

              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label>
                  Site web
                  <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              {notice ? (
                <p role="alert" className="mt-4 flex items-start gap-2 rounded-lg bg-[color-mix(in_srgb,var(--destructive)_12%,transparent)] px-3.5 py-2.5 text-[13.5px] leading-snug text-destructive">
                  <SectionIcon.warning className="mt-px" />
                  {notice}
                </p>
              ) : null}

              <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-[380px] text-[12.5px] leading-relaxed text-muted-foreground">{consent}</p>
                <button type="submit" disabled={sending} className={cn(BUTTON.base, BUTTON.primary, "h-11 w-full px-5 sm:w-auto")}>
                  {sending ? "Envoi…" : "Envoyer le message"}
                  {sending ? null : <SectionIcon.send />}
                </button>
              </div>
            </form>
          )}
        </div>
        <style>{`.dh-cd-pop{animation:dh-cd-pop .35s cubic-bezier(.2,.8,.2,1) both}@keyframes dh-cd-pop{from{opacity:0;transform:translateY(10px)}}@media (prefers-reduced-motion:reduce){.dh-cd-pop{animation:none}}`}</style>
      </dialog>
    </>
  );
}
