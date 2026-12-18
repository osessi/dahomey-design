"use client";

/**
 * The contact dialog of the whole site: a native modal <dialog> (Escape, a click on the backdrop,
 * focus kept inside and handed back on close), a chamfered frame on wide screens and a full-screen
 * sheet on phones. Every link to #contact opens it, and so does `openContactDialog()`.
 *
 * There is no server behind it yet: once the form checks out, it hands the message to the
 * visitor's mail app, addressed to the project, and says so.
 */
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Blocks, CircleAlert, CircleCheck, Ellipsis, Handshake, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocalHref } from "@/i18n/use-local-href";
import { SlantMorphButton } from "@/components/dahomey/ui/slant-morph-button";
import { useFormat } from "./use-format";

export const CONTACT_EMAIL = "contact@dahomey.dev";
const HASH = "#contact";
const OPEN_EVENT = "dahomey:contact-open";

/** Opens the contact dialog from anywhere on the page. */
export function openContactDialog() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

const REASONS = [
  { id: "custom", icon: Blocks, color: "var(--primary)", ink: "var(--primary-foreground)" },
  { id: "pro", icon: Sparkles, color: "#B9BEC6", ink: "#111214" },
  { id: "partnership", icon: Handshake, color: "var(--brand-2)", ink: "#111214" },
  { id: "other", icon: Ellipsis, color: "#8A8D82", ink: "#FFFFFF" },
] as const;

type Values = { name: string; email: string; project: string; reason: string; message: string };
type Field = keyof Values;
const EMPTY: Values = { name: "", email: "", project: "", reason: "", message: "" };
const MAX = { name: 80, email: 160, project: 120, message: 2000 };

type ErrorKey = "name" | "email" | "reason" | "message";
type ReasonId = (typeof REASONS)[number]["id"];

/** The fields to fix, each with the key of its message (`site.contact.errors.*`). */
function check(v: Values): Partial<Record<Field, ErrorKey>> {
  const e: Partial<Record<Field, ErrorKey>> = {};
  if (v.name.trim().length < 2) e.name = "name";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "email";
  if (!v.reason) e.reason = "reason";
  if (v.message.trim().length < 20) e.message = "message";
  return e;
}

/** One cell of the ruled sheet: a mono label over a borderless field, its error under it. */
function Cell({ id, label, hint, error, className, children }: { id: string; label: string; hint?: string; error?: string; className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "group/cell relative flex min-w-0 flex-col gap-1.5 border-b border-[var(--tk-line)] px-4 pt-3 pb-3 transition-colors focus-within:bg-[color-mix(in_srgb,var(--primary)_6%,transparent)] sm:px-5",
        error && "bg-destructive/[0.05]",
        className,
      )}
    >
      <label
        htmlFor={id}
        className="flex items-baseline justify-between gap-2 font-mono text-[10.5px] font-medium tracking-[0.14em] text-foreground/55 uppercase transition-colors group-focus-within/cell:text-(--dd-ink)"
      >
        {label}
        {hint && <span className="tracking-[0.08em] text-foreground/40 normal-case">{hint}</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-[12.5px] leading-snug text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

const FIELD = "w-full min-w-0 bg-transparent text-[16px] text-foreground outline-none placeholder:text-foreground/35 sm:text-[15.5px]";

export function ContactDialog() {
  const t = useTranslations("site.contact");
  const local = useLocalHref();
  const { number } = useFormat();
  const dialog = useRef<HTMLDialogElement>(null);
  const firstField = useRef<HTMLInputElement>(null);
  const doneButton = useRef<HTMLButtonElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const opener = useRef<Element | null>(null);
  const uid = useId();
  const ids = { name: `${uid}-name`, email: `${uid}-email`, project: `${uid}-project`, reason: `${uid}-reason`, message: `${uid}-message` };
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, ErrorKey>>>({});
  const [tried, setTried] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const open = useCallback(() => {
    const el = dialog.current;
    if (!el || el.open) return;
    opener.current = document.activeElement;
    el.showModal();
    document.documentElement.style.overflow = "hidden";
    requestAnimationFrame(() => firstField.current?.focus({ preventScroll: true }));
  }, []);

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === HASH) open();
    };
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      const url = new URL(link.href, window.location.href);
      if (url.hash !== HASH || url.origin !== window.location.origin) return;
      event.preventDefault();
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
  }, [open]);

  useEffect(() => {
    if (sentTo !== null) doneButton.current?.focus();
  }, [sentTo]);

  function onClose() {
    document.documentElement.style.overflow = "";
    if (window.location.hash === HASH) window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    if (sentTo !== null) {
      setValues(EMPTY);
      setErrors({});
      setTried(false);
      setSentTo(null);
    }
    const back = opener.current;
    opener.current = null;
    if (back instanceof HTMLElement && back.isConnected) back.focus({ preventScroll: true });
  }

  function set(field: Field, value: string) {
    const next = { ...values, [field]: value };
    setValues(next);
    if (tried) setErrors(check(next));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setTried(true);
    const found = check(values);
    setErrors(found);
    const first = (Object.keys(ids) as Field[]).find((f) => found[f]);
    if (first) {
      const target = first === "reason" ? dialog.current?.querySelector<HTMLInputElement>(`input[name="${ids.reason}"]`) : document.getElementById(ids[first]);
      target?.focus();
      return;
    }
    // A bot fills every field, this one included: say nothing, send nothing.
    if (honeypot.current?.value) {
      setSentTo(values.name.trim().split(/\s+/)[0]);
      return;
    }
    const reason = t(`reasons.${values.reason as ReasonId}`);
    const subject = `[${reason}] ${values.project.trim() || "Dahomey Design"}`;
    const body = [
      `${t("name")} : ${values.name.trim()}`,
      `${t("email")} : ${values.email.trim()}`,
      values.project.trim() ? `${t("project")} : ${values.project.trim()}` : null,
      `${t("reason")} : ${reason}`,
      "",
      values.message.trim(),
    ]
      .filter((l) => l !== null)
      .join("\n");
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSentTo(values.name.trim().split(/\s+/)[0]);
  }

  const describedBy = (field: Field, extra?: string) => [errors[field] ? `${ids[field]}-error` : null, extra ?? null].filter(Boolean).join(" ") || undefined;
  const count = values.message.length;

  return (
    // The backdrop click mirrors Escape, which the native dialog already handles.
    <dialog
      ref={dialog}
      aria-labelledby={`${uid}-title`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="dd-dialog m-0 h-dvh w-screen text-foreground sm:m-auto sm:h-fit sm:w-[min(760px,calc(100vw-48px))]"
    >
      <div className="dd-frame h-full sm:h-auto">
        <div className="dd-frame-cut flex h-full flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain sm:max-h-[calc(100dvh-48px)]">
            <div className="px-4 pt-5 pb-8 sm:px-10 sm:pt-9 sm:pb-10">
              <header className="relative pb-6 sm:pb-7">
                <div className="min-w-0 pe-12 text-start">
                  <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-(--dd-ink) uppercase">{t("eyebrow")}</p>
                  <h2 id={`${uid}-title`} className="dd-title mt-2 text-[28px] leading-[1.05] text-foreground sm:text-[40px]">
                    {sentTo === null ? t("title") : t("thanks", { name: sentTo })}
                  </h2>
                  {sentTo === null && (
                    <p className="mt-2.5 max-w-[520px] text-[14.5px] leading-relaxed text-foreground/65 sm:text-[15.5px]">
                      {t("lead")}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dialog.current?.close()}
                  aria-label={t("close")}
                  className="absolute top-0 end-0 grid size-10 cursor-pointer place-items-center border border-[var(--tk-edge)] text-foreground/70 transition-colors hover:border-foreground/40 hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <X className="size-4" />
                </button>
              </header>

              {sentTo !== null ? (
                <div role="status" className="grid justify-items-start gap-5">
                  <div className="flex items-start gap-3">
                    <CircleCheck className="mt-0.5 size-6 shrink-0 text-(--dd-ink)" aria-hidden="true" />
                    <p className="text-[16px] leading-relaxed text-foreground/80">
                      {t.rich("sent", {
                        email: CONTACT_EMAIL,
                        mail: (chunks) => (
                          <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-foreground underline decoration-foreground/30 underline-offset-2 hover:decoration-foreground">
                            {chunks}
                          </a>
                        ),
                      })}
                    </p>
                  </div>
                  <button
                    ref={doneButton}
                    type="button"
                    onClick={() => dialog.current?.close()}
                    className="inline-flex h-11 cursor-pointer items-center border border-[var(--tk-edge)] px-5 text-[14px] font-medium text-foreground transition-colors hover:border-foreground/40 hover:bg-surface-2"
                  >
                    {t("close")}
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} noValidate>
                  <div className="group/box dd-frame w-full">
                    <div className="dd-frame-cut bg-[color-mix(in_srgb,var(--primary)_28%,transparent)]! p-[5px] transition-colors duration-300 group-focus-within/box:bg-[color-mix(in_srgb,var(--primary)_45%,transparent)]!">
                      <div className="dd-frame" style={{ "--c": "12px" } as CSSProperties}>
                        <div className="dd-frame-cut text-start">
                          <div className="grid grid-cols-2">
                            <Cell id={ids.name} label={t("name")} error={errors.name && t(`errors.${errors.name}`)} className="col-span-2 sm:col-span-1 sm:border-e">
                              <input
                                ref={firstField}
                                id={ids.name}
                                value={values.name}
                                onChange={(e) => set("name", e.target.value)}
                                autoComplete="name"
                                maxLength={MAX.name}
                                placeholder={t("namePlaceholder")}
                                aria-invalid={Boolean(errors.name)}
                                aria-describedby={describedBy("name")}
                                className={FIELD}
                              />
                            </Cell>
                            <Cell id={ids.email} label={t("email")} error={errors.email && t(`errors.${errors.email}`)} className="col-span-2 sm:col-span-1">
                              <input
                                id={ids.email}
                                type="email"
                                inputMode="email"
                                value={values.email}
                                onChange={(e) => set("email", e.target.value)}
                                autoComplete="email"
                                spellCheck={false}
                                maxLength={MAX.email}
                                placeholder={t("emailPlaceholder")}
                                aria-invalid={Boolean(errors.email)}
                                aria-describedby={describedBy("email")}
                                className={FIELD}
                              />
                            </Cell>
                            <Cell id={ids.project} label={t("project")} hint={t("optional")} className="col-span-2">
                              <input
                                id={ids.project}
                                value={values.project}
                                onChange={(e) => set("project", e.target.value)}
                                autoComplete="organization"
                                maxLength={MAX.project}
                                placeholder={t("projectPlaceholder")}
                                className={FIELD}
                              />
                            </Cell>
                          </div>

                          <fieldset aria-describedby={describedBy("reason")} className={cn("group/cell border-b border-[var(--tk-line)] px-4 pt-3 pb-3.5 sm:px-5", errors.reason && "bg-destructive/[0.05]")}>
                            <legend className="float-left mb-2.5 w-full font-mono text-[10.5px] font-medium tracking-[0.14em] text-foreground/55 uppercase transition-colors group-focus-within/cell:text-(--dd-ink)">
                              {t("reason")}
                            </legend>
                            <div className="clear-both flex flex-wrap gap-2">
                              {REASONS.map((r) => {
                                const chosen = values.reason === r.id;
                                const Glyph = r.icon;
                                return (
                                  <label
                                    key={r.id}
                                    data-chosen={chosen || undefined}
                                    style={{ "--reason": r.color, "--reason-ink": r.ink } as CSSProperties}
                                    className="dd-reason relative inline-flex h-9 cursor-pointer items-center gap-2 border px-3 text-[13.5px] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring"
                                  >
                                    <input type="radio" name={ids.reason} value={r.id} checked={chosen} onChange={() => set("reason", r.id)} className="sr-only" />
                                    <Glyph className="dd-reason-icon size-4 shrink-0" aria-hidden="true" />
                                    {t(`reasons.${r.id}`)}
                                  </label>
                                );
                              })}
                            </div>
                            {errors.reason && (
                              <p id={`${ids.reason}-error`} className="mt-2 text-[12.5px] text-destructive">
                                {t(`errors.${errors.reason}`)}
                              </p>
                            )}
                          </fieldset>

                          <Cell id={ids.message} label={t("message")} error={errors.message && t(`errors.${errors.message}`)} className="border-b-0">
                            <textarea
                              id={ids.message}
                              value={values.message}
                              onChange={(e) => set("message", e.target.value)}
                              rows={4}
                              maxLength={MAX.message}
                              placeholder={t("messagePlaceholder")}
                              aria-invalid={Boolean(errors.message)}
                              aria-describedby={describedBy("message", `${ids.message}-count`)}
                              className={cn(FIELD, "min-h-[104px] resize-none leading-relaxed")}
                            />
                            <p id={`${ids.message}-count`} className={cn("self-end font-mono text-[11px] tabular-nums", count >= MAX.message - 100 ? "text-destructive" : "text-foreground/45")}>
                              {number(count)} / {number(MAX.message)}
                            </p>
                          </Cell>
                          <span aria-hidden="true" className="dd-frame-rim" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                    <label>
                      {t("website")}
                      <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
                    </label>
                  </div>

                  {tried && Object.keys(errors).length > 0 && (
                    <p role="alert" className="mt-4 flex items-start gap-2 border border-destructive/30 bg-destructive/[0.06] px-3.5 py-2.5 text-[13.5px] leading-snug text-destructive">
                      <CircleAlert className="mt-px size-4 shrink-0" aria-hidden="true" />
                      {t("missing")}
                    </p>
                  )}

                  <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="max-w-[380px] text-[12.5px] leading-relaxed text-foreground/55">
                      {t.rich("note", {
                        privacy: (chunks) => (
                          <a href={local("/confidentialite")} className="text-foreground/80 underline decoration-foreground/30 underline-offset-2 hover:decoration-foreground">
                            {chunks}
                          </a>
                        ),
                      })}
                    </p>
                    <SlantMorphButton type="submit" className="w-full shrink-0 sm:w-auto [&>span:first-child]:flex-1 [&>span:first-child]:justify-center sm:[&>span:first-child]:flex-none">
                      {t("send")}
                    </SlantMorphButton>
                  </div>
                </form>
              )}
            </div>
          </div>
          <span aria-hidden="true" className="dd-frame-rim" />
        </div>
      </div>
    </dialog>
  );
}
