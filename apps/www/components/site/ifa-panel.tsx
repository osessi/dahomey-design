"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";

import { signFromString } from "@/lib/fa";
import { loadFigures } from "@/lib/ifa/figures";
import { loadIconSource } from "@/lib/ifa/icon-source";
import { libraryResponder, type IfaAnswer, type IfaResponder, type Library } from "@/lib/ifa/library";
import type { ItemMeta } from "@/lib/registry/types";
import { cn } from "@/lib/utils";
import { FaLoader } from "@/registry/dahomey/ui/fa-loader";
import { Button } from "@/registry/dahomey/ui/button";
import { FaSign } from "@/registry/dahomey/ui/fa-sign";
import type { OrbState } from "@/registry/dahomey/ui/orb/look";
import { IfaResults } from "./ifa/results";
import { LazyOrb } from "./lazy-orb";

// Shortest time the orb spends consulting, so the state reads as a step and not a flicker.
const CONSULT_MIN_MS = 900;
// How long the orb keeps speaking once the answer is shown, before it listens again.
const SPEAK_MS = 1800;
const MAX_QUERY_LENGTH = 200;
// Below this height the orb shrinks, so the field and the first results stay in view.
const SHORT_VIEWPORT = "(max-height: 760px)";

function subscribeShortViewport(onChange: () => void) {
  const query = window.matchMedia(SHORT_VIEWPORT);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useShortViewport() {
  return useSyncExternalStore(
    subscribeShortViewport,
    () => window.matchMedia(SHORT_VIEWPORT).matches,
    () => false,
  );
}

const FOCUSABLE = 'a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[tabindex]:not([tabindex="-1"])';

const SUGGESTIONS = ["un bouton", "une landing page", "un chargement élégant", "un serveur", "une orbe qui écoute"];

const STATE_LABEL: Partial<Record<OrbState, string>> = {
  listening: "à l'écoute",
  consulting: "consulte",
  speaking: "répond",
};

// The arc of the ring around the orb, as a share of the circle, per state.
const RING_ARC: Partial<Record<OrbState, number>> = { listening: 8, consulting: 46, speaking: 100 };

const CSS = [
  ".dh-ifa{margin:auto;padding:0;border:0;background:transparent;color:var(--foreground);width:min(560px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 24px);overflow:hidden}",
  ".dh-ifa::backdrop{background:rgb(13 14 11 / .62)}",
  "[data-theme=light] .dh-ifa::backdrop{background:rgb(23 23 20 / .32)}",
  ".dh-ifa[open]{animation:dh-ifa-open .32s cubic-bezier(.22,1,.36,1) both}",
  ".dh-ifa[open]::backdrop{animation:dh-ifa-fade .24s ease-out both}",
  "@keyframes dh-ifa-open{from{opacity:0;transform:translateY(10px) scale(.98)}}",
  "@keyframes dh-ifa-fade{from{opacity:0}}",
  ".dh-ifa-in{animation:dh-ifa-rise .38s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--dh-ifa-k,0)*60ms)}",
  "@keyframes dh-ifa-rise{from{opacity:0;transform:translateY(6px)}}",
  ".dh-ifa-arc{transition:stroke-dasharray .8s cubic-bezier(.22,1,.36,1)}",
  ".dh-ifa-ring[data-state=consulting]{animation:dh-ifa-spin 2.4s linear infinite}",
  "@keyframes dh-ifa-spin{to{transform:rotate(360deg)}}",
  ".dh-ifa-dot{animation:dh-ifa-pulse 1.2s ease-in-out infinite}",
  "@keyframes dh-ifa-pulse{50%{opacity:.35}}",
  "@media (prefers-reduced-motion: reduce){.dh-ifa[open],.dh-ifa[open]::backdrop,.dh-ifa-in,.dh-ifa-ring,.dh-ifa-dot{animation:none}.dh-ifa-arc{transition:none}}",
].join("");

export type IfaPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What answers the requests. Defaults to the library search; the future agent plugs in here. */
  responder?: IfaResponder;
  /** The library to search, passed down from the server (the registry stays out of the bundle). */
  items: ItemMeta[];
  /** A request to ask as soon as the panel opens (the home page's Ifa field sends one). */
  initialQuery?: string;
};

/**
 * « Demande à Ifa »: a modal panel where the Ifa orb listens to a request, consults the
 * library (components, blocks, isometric figures, icons when the build has them) and answers
 * with a card per element: a live mini-preview, its page and its install command.
 */
export function IfaPanel({ open, onOpenChange, responder = libraryResponder, items, initialQuery }: IfaPanelProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  // The native modal dialog traps focus, makes the page inert and gives focus back on close.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // showModal() focuses the first control (the close button): start on the request field.
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="dh-ifa"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        // Escape: let the owner close it, so `open` stays the source of truth.
        event.preventDefault();
        onOpenChange(false);
      }}
      onClose={() => {
        if (open) onOpenChange(false);
      }}
      onClick={(event) => {
        // A click on the backdrop lands on the <dialog> itself.
        if (event.target === event.currentTarget) onOpenChange(false);
      }}
      onKeyDown={(event) => {
        // The native modal lets Tab leave for the browser's own controls: wrap around instead.
        if (event.key !== "Tab") return;
        const stops = [...event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
          (el) => !el.closest("[inert]") && el.getClientRects().length > 0,
        );
        const first = stops[0];
        const last = stops[stops.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }}
    >
      <style href="dahomey-ifa-panel" precedence="default">
        {CSS}
      </style>
      {open && (
        <PanelBody
          titleId={titleId}
          descriptionId={descriptionId}
          responder={responder}
          items={items}
          initialQuery={initialQuery}
          onClose={() => onOpenChange(false)}
        />
      )}
    </dialog>
  );
}

type Phase =
  | { kind: "idle" }
  | { kind: "consulting"; query: string }
  | { kind: "answered"; query: string; answer: IfaAnswer };

function PanelBody({
  titleId,
  descriptionId,
  responder,
  items,
  initialQuery,
  onClose,
}: {
  titleId: string;
  descriptionId: string;
  responder: IfaResponder;
  items: ItemMeta[];
  initialQuery?: string;
  onClose: () => void;
}) {
  const t = useTranslations("ifaPanel");
  const [query, setQuery] = useState(initialQuery ?? "");
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [speaking, setSpeaking] = useState(false);
  const compact = useShortViewport();
  const inputRef = useRef<HTMLInputElement>(null);
  const request = useRef(0);
  const speakTimer = useRef(0);
  const library = useRef<Promise<Library> | null>(null);

  // The figures and the icon source load as the panel opens, while the visitor types.
  function getLibrary(): Promise<Library> {
    library.current ??= Promise.all([
      loadFigures().catch(() => []),
      loadIconSource().catch(() => null),
    ]).then(([figures, icons]) => ({ items, figures, icons }));
    return library.current;
  }
  useEffect(() => {
    void getLibrary();
    // Once per opening: `items` comes from the server and does not change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A request handed over on opening is asked at once.
  useEffect(() => {
    if (initialQuery?.trim()) void ask(initialQuery);
    // Once per opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      request.current += 1;
      window.clearTimeout(speakTimer.current);
    };
  }, []);

  const orbState: OrbState = phase.kind === "consulting" ? "consulting" : speaking ? "speaking" : "listening";

  async function ask(text: string) {
    const asked = text.trim();
    if (!asked) {
      inputRef.current?.focus();
      return;
    }
    const id = ++request.current;
    window.clearTimeout(speakTimer.current);
    setSpeaking(false);
    setPhase({ kind: "consulting", query: asked });
    const [result] = await Promise.all([
      // A responder that fails (the future network agent) gets an honest answer, not a stuck orb.
      Promise.resolve()
        .then(async () => responder.answer(asked, await getLibrary()))
        .catch((): IfaAnswer => ({ text: "Ifa n'a pas pu consulter la bibliothèque. Réessaie.", results: [] })),
      new Promise((resolve) => window.setTimeout(resolve, CONSULT_MIN_MS)),
    ]);
    if (id !== request.current) return;
    setPhase({ kind: "answered", query: asked, answer: result });
    setSpeaking(true);
    speakTimer.current = window.setTimeout(() => setSpeaking(false), SPEAK_MS);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void ask(query);
  }

  return (
    <div className="max-h-[calc(100dvh-24px)] overflow-y-auto overscroll-contain rounded-2xl bg-surface-1 p-2" data-testid="ifa-scroll" data-ifa-scroll>
      <div className="relative flex flex-col rounded-xl bg-surface-2">
        <div className="sticky top-0 z-10 flex items-center justify-between rounded-t-xl bg-surface-2 px-3.5 pt-3 pb-1">
          <span
            className="inline-flex h-[26px] items-center gap-2 rounded-sm bg-surface-3 px-2.5 font-mono text-xs"
            data-testid="ifa-state"
            data-state={orbState}
          >
            <span className="dh-ifa-dot size-1.5 rounded-full bg-primary" aria-hidden />
            Ifa · {STATE_LABEL[orbState] ? t(`state.${orbState as "listening" | "consulting" | "speaking"}`) : null}
          </span>
          <Button type="button" variant="ghost" size="icon-sm" onClick={onClose} aria-label={t("close")} className="text-muted-foreground">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </Button>
        </div>

        <div className={cn("relative grid place-items-center", compact ? "h-[168px]" : "h-[248px]")} aria-hidden>
          <Ring state={orbState} size={compact ? 156 : 236} />
          <LazyOrb state={orbState} size={compact ? 120 : 184} />
        </div>

        <div className="px-5 pb-4 text-center">
          <h2 id={titleId} className="text-lg font-semibold tracking-tight">
            {t("title")}
          </h2>
          <p id={descriptionId} className="mt-1 text-sm text-muted-foreground">
            {t("lead")}
          </p>
        </div>

        <div className="mx-2.5 mb-2.5 grid gap-3 rounded-xl bg-surface-1 p-3">
          <form onSubmit={onSubmit} role="search" className="flex h-11 items-center gap-2.5 rounded-md bg-surface-2 pe-1.5 ps-3 focus-within:outline-1 focus-within:outline-ring/70">
            <FaSign sign={signFromString(query || "Ifa")} size={18} className="shrink-0 text-muted-foreground" />
            <label htmlFor={`${titleId}-q`} className="sr-only">
              Ta demande
            </label>
            <input
              ref={inputRef}
              data-autofocus
              maxLength={MAX_QUERY_LENGTH}
              id={`${titleId}-q`}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("placeholder")}
              autoComplete="off"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <Button type="submit" size="icon-sm" aria-label={t("ask")} disabled={phase.kind === "consulting"}>
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </Button>
          </form>

          <div aria-live="polite" className="min-h-7">
            {phase.kind === "idle" && (
              <div className="grid gap-2.5">
                <p className="text-[13px] text-muted-foreground">{t("tryExample")}</p>
                <ul className="flex flex-wrap gap-1.5">
                  {SUGGESTIONS.map((s) => (
                    <li key={s}>
                      <Button
                        type="button"
                        variant="soft"
                        size="xs"
                        onClick={() => {
                          setQuery(s);
                          void ask(s);
                        }}
                        className="h-7 px-2.5 text-[13px] font-normal"
                      >
                        « {s} »
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {phase.kind === "consulting" && (
              <p className="dh-ifa-in flex items-center gap-2.5 text-[13px] text-muted-foreground">
                <FaLoader size="sm" label={t("searching")} sign={signFromString(phase.query)} />
                {t("consulting")}
              </p>
            )}
            {phase.kind === "answered" && <IfaResults answer={phase.answer} />}
          </div>
        </div>
      </div>
    </div>
  );
}

/** The thin ring around the orb: twelve ticks and an arc that grows with the state. */
function Ring({ state, size }: { state: OrbState; size: number }) {
  const arc = RING_ARC[state] ?? 8;
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className="dh-ifa-ring absolute overflow-visible"
      data-state={state}
    >
      <circle cx="50" cy="50" r="48" fill="none" stroke="var(--surface-3)" strokeWidth="0.45" />
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          x1="50"
          y1="0.6"
          x2="50"
          y2="3"
          stroke="var(--muted-foreground)"
          strokeOpacity="0.5"
          strokeWidth="0.45"
          transform={`rotate(${i * 30} 50 50)`}
        />
      ))}
      <circle
        className="dh-ifa-arc"
        cx="50"
        cy="50"
        r="48"
        fill="none"
        stroke="var(--primary)"
        strokeWidth="0.7"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={`${arc} ${100 - arc}`}
        transform="rotate(-90 50 50)"
      />
    </svg>
  );
}
