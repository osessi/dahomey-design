/*
 * A course player: modules and lessons in an outline, and the lesson in front: a video with its
 * captions, an audio with its transcript, a text, a PDF, a quiz or your own content. A lesson is
 * done when the media has really been played (seeking ahead does not count), when its reading
 * time has passed with the tab in view, or when its quiz is passed. Lessons can open in order.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { addWatched, courseRatio, formatClock, lessonStates, type LessonState } from "@/components/dahomey/lms/lms-core";
import { FOCUS, GHOST, Icon, LABEL, LiveRegion, Meter, PRIMARY, ProgressRing, Rosette, SECONDARY, useControllableState } from "@/components/dahomey/lms/lms-ui";
import { Quiz, type QuizProps } from "@/components/dahomey/lms/quiz";

type LessonBase = { id: string; title: string; /** Minutes or seconds shown in the outline, in seconds. */ duration?: number };

export type Lesson =
  | (LessonBase & { kind: "video"; src: string; poster?: string; captions?: { src: string; label: string; lang: string } })
  | (LessonBase & { kind: "audio"; src: string; transcript?: React.ReactNode })
  | (LessonBase & { kind: "text"; body: React.ReactNode; /** Seconds in view before the lesson can be marked done. */ minTime?: number })
  | (LessonBase & { kind: "pdf"; src: string; minTime?: number })
  | (LessonBase & { kind: "quiz"; quiz: Omit<QuizProps, "onComplete" | "locale"> })
  | (LessonBase & { kind: "custom"; render: (api: { complete: () => void; done: boolean }) => React.ReactNode });

export type CourseModule = { id: string; title: string; lessons: Lesson[] };
export type Course = { title: string; modules: CourseModule[] };
export type CourseProgress = Record<string, "started" | "done" | undefined>;

export type LessonPlayerLabels = {
  contents: string;
  lessonsDone: (done: number, total: number) => string;
  lesson: (i: number, n: number) => string;
  kinds: Record<Lesson["kind"], string>;
  previous: string;
  next: string;
  markDone: string;
  done: string;
  wait: (time: string) => string;
  watch: (pct: number) => string;
  passQuiz: string;
  locked: string;
  lockedHint: string;
  transcript: string;
  openPdf: string;
  finished: string;
  completedLesson: (title: string) => string;
  courseDone: string;
};

const FR: LessonPlayerLabels = {
  contents: "Sommaire",
  lessonsDone: (d, t) => `${d} leçon${d > 1 ? "s" : ""} sur ${t}`,
  lesson: (i, n) => `Leçon ${i} sur ${n}`,
  kinds: { video: "Vidéo", audio: "Audio", text: "Lecture", pdf: "Document", quiz: "Quiz", custom: "Activité" },
  previous: "Précédente",
  next: "Suivante",
  markDone: "Marquer comme terminée",
  done: "Terminée",
  wait: (t) => `Encore ${t} de lecture`,
  watch: (p) => `Vue à ${p} %`,
  passQuiz: "Réussis le quiz pour continuer",
  locked: "Verrouillée",
  lockedHint: "Termine la leçon précédente pour ouvrir celle-ci.",
  transcript: "Transcription",
  openPdf: "Ouvrir le document",
  finished: "Parcours terminé",
  completedLesson: (t) => `Leçon terminée : ${t}`,
  courseDone: "Toutes les leçons sont terminées.",
};

const EN: LessonPlayerLabels = {
  contents: "Contents",
  lessonsDone: (d, t) => `${d} of ${t} lessons`,
  lesson: (i, n) => `Lesson ${i} of ${n}`,
  kinds: { video: "Video", audio: "Audio", text: "Reading", pdf: "Document", quiz: "Quiz", custom: "Activity" },
  previous: "Previous",
  next: "Next",
  markDone: "Mark as done",
  done: "Done",
  wait: (t) => `${t} of reading left`,
  watch: (p) => `${p} % watched`,
  passQuiz: "Pass the quiz to go on",
  locked: "Locked",
  lockedHint: "Finish the previous lesson to open this one.",
  transcript: "Transcript",
  openPdf: "Open the document",
  finished: "Course complete",
  completedLesson: (t) => `Lesson done: ${t}`,
  courseDone: "Every lesson is done.",
};

const KIND_ICON = { video: Icon.video, audio: Icon.audio, text: Icon.text, pdf: Icon.file, quiz: Icon.quiz, custom: Icon.play } as const;

export type LessonPlayerProps = {
  course: Course;
  progress?: CourseProgress;
  defaultProgress?: CourseProgress;
  onProgressChange?: (progress: CourseProgress) => void;
  /** Opens a lesson only once the previous one is done. */
  sequential?: boolean;
  /** The share of a video or audio to play before it counts as done. */
  completeAt?: number;
  /** The lesson open at first; by default the first one not done. */
  defaultLesson?: string;
  onLessonChange?: (lessonId: string) => void;
  locale?: "fr" | "en";
  labels?: Partial<LessonPlayerLabels>;
  className?: string;
};

/** Seconds the tab is in view while `active`, per key. */
function useVisibleSeconds(key: string, active: boolean) {
  const [seconds, setSeconds] = React.useState<Record<string, number>>({});
  React.useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") setSeconds((s) => ({ ...s, [key]: (s[key] ?? 0) + 1 }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [key, active]);
  return seconds[key] ?? 0;
}

/** A course player: outline, lesson, progress, and the rules that make a lesson done. */
export function LessonPlayer({ course, progress: progressProp, defaultProgress = {}, onProgressChange, sequential = false, completeAt = 0.9, defaultLesson, onLessonChange, locale = "fr", labels, className }: LessonPlayerProps) {
  const t = { ...(locale === "en" ? EN : FR), ...labels };
  const [progress, setProgress] = useControllableState<CourseProgress>(progressProp, defaultProgress, onProgressChange);
  const flat = React.useMemo(() => course.modules.flatMap((m) => m.lessons.map((l) => ({ lesson: l, module: m }))), [course]);
  const ids = flat.map((f) => f.lesson.id);
  const states = lessonStates(ids, progress, sequential);
  const [current, setCurrent] = React.useState(() => defaultLesson ?? ids.find((id) => progress[id] !== "done") ?? ids[0]);
  const [tocOpen, setTocOpen] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const index = Math.max(0, ids.indexOf(current));
  const { lesson, module } = flat[index];
  const done = progress[lesson.id] === "done";
  const ratio = courseRatio(ids, progress);
  const doneCount = ids.filter((id) => progress[id] === "done").length;
  const main = React.useRef<HTMLDivElement>(null);

  const timed = (lesson.kind === "text" || lesson.kind === "pdf") && Boolean(lesson.minTime) && !done;
  const seen = useVisibleSeconds(lesson.id, timed);
  const waitLeft = timed && (lesson.kind === "text" || lesson.kind === "pdf") ? Math.max(0, (lesson.minTime ?? 0) - seen) : 0;

  React.useEffect(() => {
    if (progress[lesson.id] === undefined) setProgress((p) => ({ ...p, [lesson.id]: "started" }));
  }, [lesson.id, progress, setProgress]);

  const complete = React.useCallback(
    (id: string) => {
      setProgress((p) => {
        if (p[id] === "done") return p;
        const next = { ...p, [id]: "done" as const };
        const title = flat.find((f) => f.lesson.id === id)?.lesson.title ?? "";
        setMessage(ids.every((x) => next[x] === "done") ? t.courseDone : t.completedLesson(title));
        return next;
      });
    },
    // ids and flat follow course; t follows locale and labels
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [setProgress, course, locale],
  );

  const open = (id: string) => {
    if (states[id] === "locked") return;
    setCurrent(id);
    setTocOpen(false);
    onLessonChange?.(id);
    requestAnimationFrame(() => main.current?.focus({ preventScroll: true }));
  };

  const prev = flat[index - 1]?.lesson;
  const next = flat[index + 1]?.lesson;
  const nextLocked = next ? states[next.id] === "locked" : true;

  return (
    <div data-slot="lesson-player" className={cn("@container overflow-hidden rounded-xl bg-surface-1 text-foreground", className)}>
      <div className="grid grid-cols-[minmax(0,1fr)] @3xl:grid-cols-[272px_minmax(0,1fr)]">
        <aside className="bg-surface-1 @3xl:min-h-full">
          <div className="grid gap-2.5 p-4 pb-3">
            <p className="text-[14px] leading-snug font-semibold tracking-[-0.01em]">{course.title}</p>
            <Meter ratio={ratio} label={t.lessonsDone(doneCount, ids.length)} />
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] text-muted-foreground">{t.lessonsDone(doneCount, ids.length)}</p>
              <button type="button" className={cn(GHOST, "h-7 text-[12px] @3xl:hidden")} aria-expanded={tocOpen} onClick={() => setTocOpen((o) => !o)}>
                <Icon.list className="size-3.5" />
                {t.contents}
              </button>
            </div>
          </div>
          <nav aria-label={t.contents} className={cn("grid gap-3 px-2 pb-3", !tocOpen && "hidden @3xl:grid")}>
            {course.modules.map((m) => (
              <div key={m.id} className="grid gap-0.5">
                <p className={cn(LABEL, "px-2.5 pt-1 pb-1")}>{m.title}</p>
                <ol className="grid gap-0.5">
                  {m.lessons.map((l) => (
                    <OutlineItem key={l.id} lesson={l} state={states[l.id]} active={l.id === lesson.id} onOpen={() => open(l.id)} t={t} />
                  ))}
                </ol>
              </div>
            ))}
          </nav>
        </aside>

        <div ref={main} tabIndex={-1} className="grid min-w-0 content-start gap-4 bg-background/40 p-4 outline-none @lg:p-6">
          <header className="grid gap-1.5">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted-foreground">
              <span>{module.title}</span>
              <span aria-hidden="true">·</span>
              <span>{t.lesson(index + 1, ids.length)}</span>
            </p>
            <h2 className="text-[20px] leading-tight font-semibold tracking-[-0.02em] @lg:text-[24px]">{lesson.title}</h2>
          </header>

          <div key={lesson.id} className="min-w-0">
            <LessonBody lesson={lesson} done={done} completeAt={completeAt} onComplete={() => complete(lesson.id)} locale={locale} t={t} />
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button type="button" className={GHOST} disabled={!prev} onClick={() => prev && open(prev.id)}>
              <Icon.arrowLeft className="size-3.5" />
              {t.previous}
            </button>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <LessonGate lesson={lesson} done={done} waitLeft={waitLeft} onDone={() => complete(lesson.id)} t={t} />
              {next ? (
                <button type="button" className={done ? PRIMARY : SECONDARY} disabled={nextLocked} title={nextLocked ? t.lockedHint : undefined} onClick={() => open(next.id)}>
                  {t.next}
                  <Icon.arrowRight className="size-3.5" />
                </button>
              ) : doneCount === ids.length ? (
                <span className="inline-flex h-8 items-center gap-1.5 text-[13px] font-medium">
                  <Rosette size={16} animate />
                  {t.finished}
                </span>
              ) : null}
            </div>
          </footer>
        </div>
      </div>
      <LiveRegion message={message} />
    </div>
  );
}

function OutlineItem({ lesson, state, active, onOpen, t }: { lesson: Lesson; state: LessonState; active: boolean; onOpen: () => void; t: LessonPlayerLabels }) {
  const KindIcon = KIND_ICON[lesson.kind];
  const locked = state === "locked";
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        aria-current={active ? "step" : undefined}
        aria-disabled={locked || undefined}
        title={locked ? t.lockedHint : undefined}
        className={cn(
          FOCUS,
          "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] leading-snug text-muted-foreground transition-colors duration-150 hover:bg-surface-2 hover:text-foreground motion-reduce:transition-none",
          active && "bg-surface-2 font-medium text-foreground",
          locked && "cursor-not-allowed opacity-55 hover:bg-transparent hover:text-muted-foreground",
        )}
      >
        <span className="grid size-5 shrink-0 place-items-center">
          {state === "done" ? <Rosette size={16} /> : locked ? <Icon.lock className="size-3.5" /> : state === "started" ? <ProgressRing ratio={0.35} size={16} /> : <KindIcon className="size-3.5" />}
        </span>
        <span className="min-w-0 flex-1">{lesson.title}</span>
        {lesson.duration ? <span className="shrink-0 font-mono text-[11px] tabular-nums">{formatClock(lesson.duration)}</span> : null}
        <span className="sr-only">
          {" "}
          · {t.kinds[lesson.kind]}
          {state === "done" ? ` · ${t.done}` : locked ? ` · ${t.locked}` : ""}
        </span>
      </button>
    </li>
  );
}

function LessonGate({ lesson, done, waitLeft, onDone, t }: { lesson: Lesson; done: boolean; waitLeft: number; onDone: () => void; t: LessonPlayerLabels }) {
  if (done)
    return (
      <span className="inline-flex h-8 items-center gap-1.5 px-1 text-[13px] font-medium">
        <Rosette size={15} />
        {t.done}
      </span>
    );
  if (lesson.kind === "quiz") return <span className="text-[12.5px] text-muted-foreground">{t.passQuiz}</span>;
  if (lesson.kind === "video" || lesson.kind === "audio" || lesson.kind === "custom") return null;
  return (
    <button type="button" className={SECONDARY} disabled={waitLeft > 0} onClick={onDone}>
      {waitLeft > 0 ? (
        <>
          <Icon.clock className="size-3.5" />
          <span className="tabular-nums">{t.wait(formatClock(waitLeft))}</span>
        </>
      ) : (
        t.markDone
      )}
    </button>
  );
}

function LessonBody({ lesson, done, completeAt, onComplete, locale, t }: { lesson: Lesson; done: boolean; completeAt: number; onComplete: () => void; locale: "fr" | "en"; t: LessonPlayerLabels }) {
  switch (lesson.kind) {
    case "video":
    case "audio":
      return <MediaLesson lesson={lesson} done={done} completeAt={completeAt} onComplete={onComplete} t={t} />;
    case "text":
      return <div className="max-w-[68ch] text-[15px] leading-[1.7] text-foreground/90 [&_h4]:mt-6 [&_h4]:mb-2 [&_h4]:text-[16px] [&_h4]:font-semibold [&_li]:my-1 [&_p]:my-3 [&_ul]:list-disc [&_ul]:pl-5">{lesson.body}</div>;
    case "pdf":
      return (
        <div className="grid gap-2">
          <object data={lesson.src} type="application/pdf" aria-label={lesson.title} className="h-[520px] w-full rounded-lg bg-surface-2">
            <p className="p-4 text-[13px] text-muted-foreground">
              <a href={lesson.src} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                {t.openPdf}
              </a>
            </p>
          </object>
          <a href={lesson.src} target="_blank" rel="noopener noreferrer" className={cn(GHOST, "justify-self-start text-[12.5px]")}>
            <Icon.file className="size-3.5" />
            {t.openPdf}
          </a>
        </div>
      );
    case "quiz":
      return <Quiz {...lesson.quiz} locale={locale} className={cn("bg-surface-2/50", lesson.quiz.className)} onComplete={(r) => r.passed && onComplete()} />;
    case "custom":
      return <>{lesson.render({ complete: onComplete, done })}</>;
  }
}

function MediaLesson({ lesson, done, completeAt, onComplete, t }: { lesson: Extract<Lesson, { kind: "video" | "audio" }>; done: boolean; completeAt: number; onComplete: () => void; t: LessonPlayerLabels }) {
  const [watched, setWatched] = React.useState(0);
  const [duration, setDuration] = React.useState(lesson.duration ?? 0);
  const last = React.useRef(0);
  const pct = duration > 0 ? Math.min(100, Math.round((watched / duration) * 100)) : 0;

  const onTime = (e: React.SyntheticEvent<HTMLMediaElement>) => {
    const now = e.currentTarget.currentTime;
    setWatched((w) => addWatched(w, last.current, now));
    last.current = now;
  };
  React.useEffect(() => {
    if (!done && duration > 0 && watched / duration >= completeAt) onComplete();
  }, [watched, duration, done, completeAt, onComplete]);
  const media = {
    src: lesson.src,
    controls: true,
    preload: "metadata" as const,
    onLoadedMetadata: (e: React.SyntheticEvent<HTMLMediaElement>) => Number.isFinite(e.currentTarget.duration) && setDuration(e.currentTarget.duration),
    onTimeUpdate: onTime,
    onSeeked: (e: React.SyntheticEvent<HTMLMediaElement>) => {
      last.current = e.currentTarget.currentTime;
    },
    // Ended counts: the last timeupdate may land a little before the end.
    onEnded: () => !done && onComplete(),
  };

  return (
    <div className="grid gap-3">
      {lesson.kind === "video" ? (
        <div className="overflow-hidden rounded-xl bg-black">
          <video {...media} poster={lesson.poster} playsInline className="aspect-video w-full" aria-label={lesson.title}>
            {lesson.captions && <track kind="captions" src={lesson.captions.src} srcLang={lesson.captions.lang} label={lesson.captions.label} default />}
          </video>
        </div>
      ) : (
        <div className="grid gap-3 rounded-xl bg-surface-2/60 p-4">
          <audio {...media} className="w-full" aria-label={lesson.title} />
          {lesson.transcript && (
            <details className="group">
              <summary className={cn(FOCUS, "flex cursor-pointer list-none items-center gap-1.5 rounded-md text-[12.5px] font-medium text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden")}>
                <Icon.chevronRight className="size-3.5 transition-transform duration-200 group-open:rotate-90 motion-reduce:transition-none" />
                {t.transcript}
              </summary>
              <div className="mt-2 max-w-[68ch] text-[14px] leading-relaxed text-foreground/85">{lesson.transcript}</div>
            </details>
          )}
        </div>
      )}
      {!done && (
        <div className="flex items-center gap-3">
          <Meter ratio={pct / 100} label={t.watch(pct)} className="max-w-48" />
          <span className="font-mono text-[11.5px] text-muted-foreground tabular-nums">{t.watch(pct)}</span>
        </div>
      )}
    </div>
  );
}
