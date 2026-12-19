"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "@/i18n/navigation";
import { useLocalHref } from "@/i18n/use-local-href";
import { FaLoader } from "@/registry/dahomey/ui/fa-loader";
import { LazyOrb } from "@/components/site/lazy-orb";
import { FaSign } from "@/registry/dahomey/ui/fa-sign";
import { cn } from "@/lib/utils";
import { Icon } from "./icons";
import { IFA_EXCHANGES, PHASE_ARC, PHASE_MS, PHASE_ORB_STATE, type IfaPhase } from "./ifa-script";
import { setDemosPaused, useDemosPaused } from "./demo-pause";
import { useReducedMotion } from "./use-reduced-motion";

const MARKS: [number, number, string][] = [
  [6, 18, "10010011"],
  [86, 12, "01100110"],
  [10, 62, "11010001"],
  [84, 58, "00101101"],
];

const wait = (ms: number, signal: { stop: boolean }) =>
  new Promise<void>((resolve, reject) => {
    window.setTimeout(() => (signal.stop ? reject(new Error("stopped")) : resolve()), ms);
  });

/** The hero scene: Ifa listens to a request, consults the library, then suggests a real registry item. */
/** The characters of a question as typed one by one (whole graphemes, for scripts with combining marks). */
const graphemes = (text: string): string[] =>
  typeof Intl !== "undefined" && "Segmenter" in Intl ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), (s) => s.segment) : Array.from(text);

export function IfaStage() {
  const t = useTranslations("home.ifa");
  const local = useLocalHref();
  const questions = IFA_EXCHANGES.map((_, i) => t(`q${i as 0 | 1 | 2 | 3 | 4}`));
  const kinds = IFA_EXCHANGES.map((e) => (e.kind === "Signature" ? t("signature") : t("component")));
  const reduced = useReducedMotion();
  const paused = useDemosPaused();
  const [phase, setPhase] = useState<IfaPhase>("speaking");
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState(graphemes(questions[0]).length);
  const fr = useLocale() === "fr";
  const router = useRouter();
  // The visitor's own request: the scene stops and the field becomes a real input.
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function startEditing() {
    setDemosPaused(true);
    setEditing(true);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const asked = draft.trim();
    if (!asked) {
      inputRef.current?.focus();
      return;
    }
    // The full « Demande à Ifa » panel lives in the docs: it opens there and asks at once.
    router.push(`/docs?ifa=${encodeURIComponent(asked.slice(0, 200))}`);
  }

  useEffect(() => {
    if (reduced || paused) return;
    const signal = { stop: false };
    let n = index;
    (async () => {
      try {
        await wait(PHASE_MS.speaking, signal);
        for (;;) {
          n = (n + 1) % IFA_EXCHANGES.length;
          const q = graphemes(questions[n]);
          setIndex(n);
          setPhase("listening");
          for (let i = 0; i <= q.length; i++) {
            setTyped(i);
            await wait(PHASE_MS.typeChar, signal);
          }
          await wait(PHASE_MS.afterTyping, signal);
          setPhase("consulting");
          await wait(PHASE_MS.consulting, signal);
          setPhase("speaking");
          await wait(PHASE_MS.speaking, signal);
        }
      } catch {
        // Stopped: paused, reduced motion or unmounted.
      }
    })();
    return () => {
      signal.stop = true;
    };
    // `index` only seeds the loop; restarting on each change would reset it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, paused]);

  // Paused mid-sentence: finish the sentence so the scene reads.
  const ex = IFA_EXCHANGES[index];
  const shownPhase: IfaPhase = paused || reduced ? (phase === "listening" ? "speaking" : phase) : phase;
  const q = paused || reduced ? questions[index] : graphemes(questions[index]).slice(0, typed).join("");
  const orbState = PHASE_ORB_STATE[shownPhase];
  const arc = PHASE_ARC[shownPhase];

  return (
    <div className="relative flex min-h-[520px] flex-col rounded-2xl bg-surface-1 p-2 transition-colors duration-400 max-md:min-h-[460px] max-sm:min-h-[420px]">
      <div className="relative flex flex-1 flex-col overflow-hidden rounded-xl bg-surface-2 transition-colors duration-400">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {MARKS.map(([x, y, bits]) => (
            <FaSign
              key={bits}
              sign={parseInt(bits, 2)}
              size={30}
              className="absolute text-surface-3"
              style={{ left: `${x}%`, top: `${y}%` }}
            />
          ))}
        </div>
        <div className="relative flex items-center justify-between px-3.5 py-3 font-mono text-xs text-muted-foreground">
          <span className="inline-flex h-[26px] items-center gap-2 rounded-sm bg-surface-3 px-2.5 text-foreground" data-testid="orb-state">
            <span className="home-dot size-1.5 rounded-full bg-primary" aria-hidden="true" />
            orb-{orbState}
          </span>
          <span className="flex items-center gap-2">
            @dahomey/orb
            {!reduced && (
              <button
                type="button"
                onClick={() => setDemosPaused(!paused)}
                aria-label={paused ? t("resume") : t("pause")}
                className="grid size-7 cursor-pointer place-items-center rounded-sm text-muted-foreground outline-none transition-colors hover:bg-surface-3 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Icon name={paused ? "play" : "pause"} className="size-3.5" />
              </button>
            )}
          </span>
        </div>

        <div className="relative grid flex-1 place-items-center [--orb:228px] [--ring:300px] max-sm:[--orb:176px] max-sm:[--ring:236px]">
          <svg viewBox="0 0 300 300" aria-hidden="true" className="home-ring absolute size-(--ring) overflow-visible">
            <circle cx="150" cy="150" r="134" />
            {Array.from({ length: 64 }, (_, i) => {
              const a = (i / 64) * Math.PI * 2;
              const r1 = i % 8 === 0 ? 140 : 144;
              const p = (n: number) => Math.round(n * 100) / 100;
              return (
                <line
                  key={i}
                  className="tick"
                  x1={p(150 + Math.cos(a) * r1)}
                  y1={p(150 + Math.sin(a) * r1)}
                  x2={p(150 + Math.cos(a) * 147)}
                  y2={p(150 + Math.sin(a) * 147)}
                  opacity={i % 8 === 0 ? 0.9 : 0.35}
                />
              );
            })}
            <circle
              className="arc"
              cx="150"
              cy="150"
              r="134"
              pathLength={100}
              strokeDasharray={`${arc} ${100 - arc}`}
              transform="rotate(-90 150 150)"
            />
          </svg>
          <div className="relative grid size-(--orb) place-items-center">
            {/* The still orb until the first interaction (and under reduced motion); three.js loads then. */}
            <LazyOrb
              state={orbState}
              size={228}
              eyes="soft"
              followPointer
              label={`Ifa, l'orbe, état ${orbState}`}
              onClick={() => undefined}
              className="home-orb rounded-full has-focus-visible:ring-2 has-focus-visible:ring-ring"
              style={{ width: "var(--orb)", height: "var(--orb)" }}
            />
          </div>
        </div>

        <div className="relative mx-2.5 mb-2.5 grid gap-2.5 rounded-xl bg-surface-1 p-3 transition-colors duration-400">
          {editing ? (
            <form
              onSubmit={onSubmit}
              role="search"
              className="flex h-10 items-center gap-2.5 rounded-md bg-surface-2 pe-1.5 ps-3 text-[13.5px] focus-within:outline-1 focus-within:outline-ring/70"
            >
              <FaSign sign={150} size={12} className="text-muted-foreground" />
              <input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape" && !draft) {
                    setEditing(false);
                    setDemosPaused(false);
                  }
                }}
                maxLength={200}
                enterKeyHint="send"
                aria-label={fr ? "Ta demande à Ifa" : "Your request to Ifa"}
                placeholder={fr ? "Décris ce que tu cherches…" : "Describe what you need…"}
                className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                aria-label={fr ? "Demander à Ifa" : "Ask Ifa"}
                className="grid size-[30px] cursor-pointer place-items-center rounded-sm bg-primary text-primary-foreground outline-none transition-colors duration-400 focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Icon name="up" className="size-3.5" />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={startEditing}
              aria-label={fr ? "Écrire ta propre demande à Ifa" : "Write your own request to Ifa"}
              className="flex h-10 w-full cursor-text items-center gap-2.5 rounded-md bg-surface-2 pe-1.5 ps-3 text-start text-[13.5px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <FaSign sign={150} size={12} className="text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate" data-testid="ifa-question">
              <span className="text-muted-foreground">{t("open")}</span>
              {q}
              {shownPhase === "listening" ? (
                <span className="home-caret" aria-hidden="true" />
              ) : (
                <span className="text-muted-foreground">{t("close")}</span>
              )}
            </span>
              <span aria-hidden="true" className="grid size-[30px] place-items-center rounded-sm bg-primary text-primary-foreground transition-colors duration-400">
                <Icon name="up" className="size-3.5" />
              </span>
            </button>
          )}
          <div className="flex min-h-7 items-center gap-2.5 text-[13px] text-muted-foreground" data-testid="ifa-answer">
            {editing && <span>{fr ? "Entrée pour demander : Ifa cherche dans toute la bibliothèque." : "Press Enter: Ifa searches the whole library."}</span>}
            {!editing && shownPhase === "listening" && <span>{t("listening")}</span>}
            {!editing && shownPhase === "consulting" && (
              <>
                <FaLoader size="sm" label={t("consulting")} className="home-fade" />
                <span className="home-fade">{t("consultingDots")}</span>
              </>
            )}
            {!editing && shownPhase === "speaking" && (
              <>
                <span className="home-fade">{t("try")}</span>
                <a
                  href={local(`/docs/components/${ex.item}`)}
                  className={cn(
                    "home-fade inline-flex h-[26px] items-center rounded-sm bg-[color-mix(in_srgb,var(--primary)_14%,transparent)] px-2.5 font-mono text-xs text-(--ink) outline-none hover:bg-[color-mix(in_srgb,var(--primary)_22%,transparent)] focus-visible:ring-2 focus-visible:ring-ring",
                  )}
                >
                  @dahomey/{ex.item}
                </a>
                <span className="home-fade">{kinds[index]}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
