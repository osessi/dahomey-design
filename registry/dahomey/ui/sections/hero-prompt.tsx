"use client";

import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { BUTTON, Eyebrow, FIELD, Rosette, SectionIcon } from "@/components/dahomey/sections/section-ui";

/**
 * The hero's prompt, the page's one call to action: the visitor says what they need (typed,
 * picked from an example, or spoken as a voice note), optionally adds their website, and the box
 * opens into a preview your `onPreview` prepares, then (optionally) asks for an email. Stages
 * tick by while the preview loads; a failure says so and offers to retry, never invented data.
 * The voice note stays in the browser unless your `onPreview` sends it.
 */

export type HeroPromptRequest = {
  /** What the visitor typed, trimmed. */
  brief: string;
  /** The website as a bare host ("acme.com"), or null. */
  site: string | null;
  /** The voice note, when one was recorded. */
  voice: { blob: Blob; seconds: number } | null;
};

type Phase = "brief" | "preview" | "email" | "done";
type PreviewState<T> = { status: "loading" } | { status: "ready"; result: T } | { status: "failed"; message: string } | { status: "voice-only" };

export type HeroPromptProps<T> = {
  /** The question the box asks; also its accessible name and placeholder. */
  label: string;
  placeholder?: string;
  /** Clickable briefs under the box: each fills it. */
  examples?: string[];
  examplesLabel?: string;
  submitLabel?: string;
  /** The website field of the bottom row. */
  withSite?: boolean;
  sitePlaceholder?: string;
  /** The voice-note button (MediaRecorder). */
  withVoice?: boolean;
  /** Longest voice note, in seconds. */
  voiceLimit?: number;
  /** Lines shown one after the other while the preview loads. */
  stages?: string[];
  previewTitle?: string;
  /** Prepares the preview. Throw (or reject) to show `failedText` and a retry. */
  onPreview: (request: HeroPromptRequest, signal: AbortSignal) => Promise<T>;
  renderPreview: (result: T, request: HeroPromptRequest) => ReactNode;
  failedText?: string;
  /** Shown instead of a preview when only a voice note was given. */
  voiceOnlyText?: string;
  /** The email step after the preview. Leave out to end on the preview. */
  email?: {
    cta: string;
    title: string;
    body?: string;
    submit: string;
    doneTitle: string;
    doneBody?: (email: string) => string;
    onSubmit?: (email: string, request: HeroPromptRequest) => void | Promise<void>;
  };
  className?: string;
};

const STAGE_MS = 1500;
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;

/** "acme.com", "www.acme.com/" or "https://acme.com/fr" → "acme.com"; null when not a host. */
export function hostOf(value: string): string | null {
  const raw = value.trim();
  if (raw === "") return null;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return url.hostname.includes(".") && !url.hostname.endsWith(".") ? url.hostname.replace(/^www\./, "") : null;
  } catch {
    return null;
  }
}

/** 75 → "1:15". */
export function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function useVoiceNote(limit: number) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [note, setNote] = useState<{ blob: Blob; seconds: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const discard = useRef(false);

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
      recorder.current?.stream.getTracks().forEach((t) => t.stop());
    },
    [],
  );

  function stop() {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    if (recorder.current?.state === "recording") recorder.current.stop();
    setRecording(false);
  }

  async function start() {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Les notes vocales ne sont pas disponibles dans ce navigateur.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      const started = Date.now();
      discard.current = false;
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (!discard.current) setNote({ blob: new Blob(chunks, { type: rec.mimeType }), seconds: Math.max(1, Math.round((Date.now() - started) / 1000)) });
      };
      rec.start();
      recorder.current = rec;
      setSeconds(0);
      setRecording(true);
      timer.current = setInterval(() => {
        const elapsed = Math.round((Date.now() - started) / 1000);
        setSeconds(elapsed);
        if (elapsed >= limit) stop();
      }, 250);
    } catch {
      setError("L'accès au micro a été refusé.");
    }
  }

  return {
    recording,
    seconds,
    note,
    error,
    start,
    stop,
    cancel: () => {
      discard.current = true;
      stop();
    },
    clear: () => setNote(null),
  };
}

function Progress({ stages }: { stages: string[] }) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setAt((i) => Math.min(i + 1, stages.length - 1)), STAGE_MS);
    return () => window.clearInterval(id);
  }, [stages.length]);
  return (
    <div className="grid gap-4 py-2" data-testid="hero-prompt-progress">
      <ol className="flex flex-wrap items-center gap-x-5 gap-y-2" aria-live="polite">
        {stages.map((stage, i) => (
          <li
            key={stage}
            aria-current={i === at ? "step" : undefined}
            className={cn(
              "inline-flex items-center gap-2 text-[14px] transition-colors duration-300",
              i < at && "text-muted-foreground",
              i === at && "font-medium text-foreground",
              i > at && "text-muted-foreground/60",
            )}
          >
            {i < at ? (
              <Rosette size={15} />
            ) : (
              <span aria-hidden="true" className={cn("inline-block size-[6px] rotate-45", i === at ? "bg-primary motion-safe:animate-pulse" : "bg-muted-foreground/40")} />
            )}
            {stage}
          </li>
        ))}
      </ol>
      <div aria-hidden="true" className="relative h-px overflow-hidden bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]">
        <span className="dh-hp-scan absolute inset-y-0 left-0 w-1/3 bg-primary" />
      </div>
      <style>{`.dh-hp-scan{animation:dh-hp-scan 1.6s cubic-bezier(.65,0,.35,1) infinite}@keyframes dh-hp-scan{from{transform:translateX(-100%)}to{transform:translateX(300%)}}@media (prefers-reduced-motion:reduce){.dh-hp-scan{animation:none;width:100%;opacity:.5}}`}</style>
    </div>
  );
}

/** The recording pill: idle it says « Parler »; recording, it shows a live level and the clock. */
function VoiceButton({ voice, limit }: { voice: ReturnType<typeof useVoiceNote>; limit: number }) {
  if (voice.recording)
    return (
      <div className="flex h-11 shrink-0 items-center gap-1 rounded-md bg-primary pr-1 pl-3 text-primary-foreground" role="group" aria-label="Enregistrement en cours">
        <span aria-hidden="true" className="flex h-4 items-center gap-[3px]">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="dh-hp-bar w-[3px] rounded-full bg-current" style={{ animationDelay: `${i * 110}ms` }} />
          ))}
        </span>
        <span className="ml-1.5 font-mono text-[13px] tabular-nums" aria-live="off">
          {clock(voice.seconds)}
          <span className="opacity-60"> / {clock(limit)}</span>
        </span>
        <button type="button" onClick={voice.cancel} aria-label="Annuler la note vocale" className="ml-1 grid size-9 place-items-center rounded-[5px] hover:bg-black/10 focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:outline-none">
          <SectionIcon.close className="size-3.5" />
        </button>
        <button type="button" onClick={voice.stop} aria-label="Terminer la note vocale" className="grid size-9 place-items-center rounded-[5px] bg-black/15 hover:bg-black/25 focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:outline-none">
          <SectionIcon.stop className="size-3.5" />
        </button>
        <style>{`.dh-hp-bar{height:30%;animation:dh-hp-bar .9s ease-in-out infinite alternate}@keyframes dh-hp-bar{to{height:100%}}@media (prefers-reduced-motion:reduce){.dh-hp-bar{animation:none;height:60%}}`}</style>
      </div>
    );
  return (
    <button type="button" onClick={() => void voice.start()} className={cn(BUTTON.base, BUTTON.quiet, "h-11")}>
      <SectionIcon.mic />
      Parler
    </button>
  );
}

export function HeroPrompt<T>({
  label,
  placeholder = label,
  examples = [],
  examplesLabel = "Essayer",
  submitLabel = "Voir l'aperçu",
  withSite = true,
  sitePlaceholder = "votre-site.fr",
  withVoice = true,
  voiceLimit = 90,
  stages = ["Lecture de votre demande", "Recherche", "Mise en forme"],
  previewTitle = "Votre aperçu",
  onPreview,
  renderPreview,
  failedText = "L'aperçu n'a pas pu être préparé pour le moment.",
  voiceOnlyText = "Votre note vocale reste dans votre navigateur : elle ne peut pas guider un aperçu. Écrivez une ligne pour en voir un.",
  email,
  className,
}: HeroPromptProps<T>) {
  const uid = useId();
  const [phase, setPhase] = useState<Phase>("brief");
  const [brief, setBrief] = useState("");
  const [siteDraft, setSiteDraft] = useState("");
  const [siteError, setSiteError] = useState<string | null>(null);
  const [preview, setPreview] = useState<PreviewState<T>>({ status: "loading" });
  const [address, setAddress] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const voice = useVoiceNote(voiceLimit);
  const briefRef = useRef<HTMLTextAreaElement>(null);
  const siteRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLParagraphElement>(null);
  const inflight = useRef<AbortController | null>(null);

  const site = withSite ? hostOf(siteDraft) : null;
  const ready = brief.trim().length >= 3 || voice.note !== null || site !== null;
  const request: HeroPromptRequest = { brief: brief.trim(), site, voice: voice.note };

  useEffect(() => () => inflight.current?.abort(), []);
  useEffect(() => {
    if (phase === "email") emailRef.current?.focus();
  }, [phase]);
  useEffect(() => {
    if (phase === "preview" && preview.status !== "loading") headingRef.current?.focus({ preventScroll: true });
  }, [phase, preview.status]);

  function run() {
    inflight.current?.abort();
    setPhase("preview");
    if (request.brief.length < 3 && site === null) {
      setPreview({ status: "voice-only" });
      return;
    }
    const controller = new AbortController();
    inflight.current = controller;
    setPreview({ status: "loading" });
    onPreview(request, controller.signal).then(
      (result) => !controller.signal.aborted && setPreview({ status: "ready", result }),
      () => !controller.signal.aborted && setPreview({ status: "failed", message: failedText }),
    );
  }

  function submit(e?: FormEvent) {
    e?.preventDefault();
    if (voice.recording) return;
    if (withSite && siteDraft.trim() !== "" && site === null) {
      setSiteError("Saisissez une adresse de site, par exemple acme.fr.");
      siteRef.current?.focus();
      return;
    }
    if (!ready) {
      briefRef.current?.focus();
      return;
    }
    run();
  }

  function edit() {
    inflight.current?.abort();
    setPhase("brief");
    window.setTimeout(() => briefRef.current?.focus(), 0);
  }

  async function submitEmail(e: FormEvent) {
    e.preventDefault();
    const value = address.trim().toLowerCase();
    if (!EMAIL.test(value)) {
      setEmailError("Saisissez une adresse valide, par exemple nom@entreprise.fr.");
      return;
    }
    setSending(true);
    try {
      await email?.onSubmit?.(value, request);
      setAddress(value);
      setPhase("done");
    } catch {
      setEmailError("L'envoi n'a pas abouti. Réessayez dans un instant.");
    } finally {
      setSending(false);
    }
  }

  const summary = [request.brief, site].filter(Boolean).join(" · ") || (voice.note ? `Note vocale · ${clock(voice.note.seconds)}` : "");

  return (
    <div className={cn("flex w-full flex-col items-center gap-4", className)}>
      <div
        data-phase={phase}
        className={cn(
          "w-full rounded-xl bg-[var(--surface-1,var(--card))] text-left transition-[max-width,box-shadow] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] focus-within:shadow-[0_0_0_1px_color-mix(in_srgb,var(--primary)_55%,transparent)] motion-reduce:transition-none",
          phase === "preview" ? "max-w-[920px]" : "max-w-[720px]",
        )}
      >
        {phase === "brief" ? (
          <form onSubmit={submit} className="flex flex-col">
            <label htmlFor={`${uid}-brief`} className="sr-only">
              {label}
            </label>
            <textarea
              ref={briefRef}
              id={`${uid}-brief`}
              value={brief}
              maxLength={1000}
              rows={2}
              placeholder={placeholder}
              onChange={(e) => setBrief(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
              className="min-h-[84px] w-full resize-none bg-transparent px-5 pt-5 pb-1 text-[17px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground sm:px-6 sm:text-[19px]"
            />
            {voice.note || voice.error || siteError ? (
              <div className="flex flex-wrap items-center gap-2 px-5 pb-1 sm:px-6">
                {voice.note && !voice.recording ? (
                  <span className="inline-flex h-7 items-center gap-1.5 rounded-md bg-[var(--surface-2,var(--muted))] pr-1 pl-2.5 text-[12.5px] font-medium">
                    <SectionIcon.wave className="size-3.5 text-primary" />
                    Note vocale · <span className="font-mono">{clock(voice.note.seconds)}</span>
                    <button type="button" onClick={voice.clear} aria-label="Retirer la note vocale" className="grid size-5 place-items-center rounded text-muted-foreground hover:bg-[var(--surface-3,var(--muted))] hover:text-foreground">
                      <SectionIcon.close className="size-3" />
                    </button>
                  </span>
                ) : null}
                {voice.error ? (
                  <span role="alert" className="text-[12.5px] text-destructive">
                    {voice.error}
                  </span>
                ) : null}
                {siteError ? (
                  <span role="alert" className="text-[12.5px] text-destructive">
                    {siteError}
                  </span>
                ) : null}
              </div>
            ) : null}
            <div className="flex flex-wrap items-center gap-2 p-3 sm:flex-nowrap sm:p-3.5">
              {withSite ? (
                <label htmlFor={`${uid}-site`} className={cn(FIELD, "flex h-11 flex-1 cursor-text items-center gap-2.5 px-3.5 focus-within:ring-2 focus-within:ring-ring")}>
                  <SectionIcon.globe className={site ? "text-primary" : "text-muted-foreground"} />
                  <span className="sr-only">Votre site (facultatif)</span>
                  <input
                    ref={siteRef}
                    id={`${uid}-site`}
                    value={siteDraft}
                    onChange={(e) => {
                      setSiteDraft(e.target.value);
                      setSiteError(null);
                    }}
                    placeholder={sitePlaceholder}
                    inputMode="url"
                    autoComplete="url"
                    spellCheck={false}
                    maxLength={200}
                    aria-invalid={siteError !== null}
                    className="w-full min-w-0 bg-transparent font-mono text-[13px] outline-none placeholder:text-muted-foreground"
                  />
                </label>
              ) : (
                <span className="hidden flex-1 sm:block" />
              )}
              {withVoice ? <VoiceButton voice={voice} limit={voiceLimit} /> : null}
              <button type="submit" disabled={voice.recording} className={cn(BUTTON.base, BUTTON.primary, "h-11 w-full px-5 sm:w-auto")}>
                {submitLabel}
                <SectionIcon.arrow />
              </button>
            </div>
          </form>
        ) : null}

        {phase === "preview" ? (
          <section aria-label={previewTitle} className="flex flex-col gap-5 p-5 sm:p-7">
            <header className="flex items-start justify-between gap-4 pb-1">
              <div className="min-w-0">
                <p ref={headingRef} tabIndex={-1} className="font-mono text-[11px] font-medium tracking-[0.12em] text-primary uppercase outline-none">
                  {previewTitle}
                </p>
                <p className="mt-1.5 line-clamp-2 text-[15px] leading-snug text-foreground">{summary}</p>
              </div>
              <button type="button" onClick={edit} className={cn(BUTTON.base, BUTTON.quiet, "h-8 px-2.5 text-[12.5px]")}>
                <SectionIcon.pencil className="size-3.5" />
                Modifier
              </button>
            </header>
            {preview.status === "loading" ? <Progress stages={stages} /> : null}
            {preview.status === "ready" ? <div className="dh-hp-in">{renderPreview(preview.result, request)}</div> : null}
            {preview.status === "failed" || preview.status === "voice-only" ? (
              <div role="status" className="flex flex-wrap items-center gap-x-4 gap-y-2 py-1">
                <p className="text-[15px]">{preview.status === "failed" ? preview.message : voiceOnlyText}</p>
                {preview.status === "failed" ? (
                  <button type="button" onClick={run} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                    <SectionIcon.retry className="size-3.5" />
                    Réessayer
                  </button>
                ) : null}
              </div>
            ) : null}
            {email && preview.status !== "loading" ? (
              <footer className="flex justify-end pt-1">
                <button type="button" onClick={() => setPhase("email")} className={cn(BUTTON.base, BUTTON.ink, "h-11 px-5")}>
                  {email.cta}
                  <SectionIcon.arrow />
                </button>
              </footer>
            ) : null}
            <style>{`.dh-hp-in{animation:dh-hp-in .45s cubic-bezier(.2,.8,.2,1) both}@keyframes dh-hp-in{from{opacity:0;transform:translateY(6px)}}@media (prefers-reduced-motion:reduce){.dh-hp-in{animation:none}}`}</style>
          </section>
        ) : null}

        {phase === "email" && email ? (
          <form onSubmit={submitEmail} noValidate className="grid gap-4 px-5 py-7 sm:px-7">
            <div className="grid gap-1">
              <p className="text-[17px] font-semibold tracking-[-0.01em]">{email.title}</p>
              {email.body ? <p className="text-[14px] text-muted-foreground">{email.body}</p> : null}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <label htmlFor={`${uid}-email`} className="sr-only">
                Adresse e-mail
              </label>
              <input
                ref={emailRef}
                id={`${uid}-email`}
                type="email"
                inputMode="email"
                autoComplete="email"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  setEmailError(null);
                }}
                placeholder="vous@entreprise.fr"
                aria-invalid={emailError !== null}
                aria-describedby={emailError ? `${uid}-email-error` : undefined}
                className={cn(FIELD, "h-11 flex-1 px-3.5")}
              />
              <button type="submit" disabled={sending} className={cn(BUTTON.base, BUTTON.primary, "h-11 px-5")}>
                {email.submit}
                <SectionIcon.arrow />
              </button>
            </div>
            {emailError ? (
              <p id={`${uid}-email-error`} role="alert" className="text-[12.5px] text-destructive">
                {emailError}
              </p>
            ) : null}
            <button type="button" onClick={() => setPhase("preview")} className="w-fit text-[13px] font-medium text-muted-foreground hover:text-foreground">
              ← Revenir à l&apos;aperçu
            </button>
          </form>
        ) : null}

        {phase === "done" && email ? (
          <div role="status" className="flex items-start gap-3 px-5 py-8 sm:px-7">
            <Rosette size={26} className="mt-0.5" />
            <div className="grid gap-1">
              <p className="text-[17px] font-semibold tracking-[-0.01em]">{email.doneTitle}</p>
              {email.doneBody ? <p className="text-[14px] text-muted-foreground">{email.doneBody(address)}</p> : null}
            </div>
          </div>
        ) : null}
      </div>

      {phase === "brief" && examples.length > 0 ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Eyebrow className="mr-1 text-[10.5px]">{examplesLabel}</Eyebrow>
          {examples.map((example) => (
            <button
              key={example}
              type="button"
              aria-pressed={brief === example}
              onClick={() => {
                setBrief(example);
                briefRef.current?.focus();
              }}
              className="h-7 rounded-md bg-[var(--surface-1,var(--card))] px-2.5 text-[12.5px] text-muted-foreground transition-colors hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {example}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
