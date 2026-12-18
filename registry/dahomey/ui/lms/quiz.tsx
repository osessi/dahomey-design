/*
 * A quiz: one answer, several answers, true or false, or a short typed answer; feedback after
 * each question or at the end; a hint; a pass mark, a number of attempts and a time limit.
 * The right answers never reach the page before an answer is checked: grade locally from an
 * answer key kept in memory, or pass `grade` to check each answer on your server, in which case
 * the answers are not in the browser at all.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  BOOLEAN_CHOICES,
  formatClock,
  gradeAnswer,
  quizScore,
  shuffled,
  type QuizChoice,
  type QuizGrade,
  type QuizKey,
  type QuizQuestion,
  type QuizResult,
} from "@/components/dahomey/lms/lms-core";
import {
  FIELD,
  FOCUS,
  GHOST,
  Icon,
  LiveRegion,
  PRIMARY,
  Rosette,
  SECONDARY,
  tone,
} from "@/components/dahomey/lms/lms-ui";

export type QuizLabels = {
  question: (i: number, n: number) => string;
  points: (n: number) => string;
  multiple: string;
  check: string;
  next: string;
  finish: string;
  checking: string;
  hint: string;
  right: string;
  wrong: string;
  rightAnswer: string;
  missed: string;
  yourAnswer: string;
  typeAnswer: string;
  true: string;
  false: string;
  passed: string;
  failed: string;
  score: (earned: number, total: number) => string;
  passMark: (n: number) => string;
  retry: string;
  attemptsLeft: (n: number) => string;
  noAttemptLeft: string;
  review: string;
  start: string;
  timed: (time: string) => string;
  timeLeft: string;
  timeUp: string;
  noAnswer: string;
  gradeError: string;
};

const FR: QuizLabels = {
  question: (i, n) => `Question ${i} sur ${n}`,
  points: (n) => `${n} pt${n > 1 ? "s" : ""}`,
  multiple: "Plusieurs réponses possibles",
  check: "Valider",
  next: "Question suivante",
  finish: "Voir le résultat",
  checking: "Vérification…",
  hint: "Un indice",
  right: "Bonne réponse",
  wrong: "Ce n'est pas ça",
  rightAnswer: "bonne réponse",
  missed: "À cocher aussi",
  yourAnswer: "ta réponse",
  typeAnswer: "Ta réponse",
  true: "Vrai",
  false: "Faux",
  passed: "Réussi",
  failed: "Pas encore",
  score: (e, t) => `${e} point${e > 1 ? "s" : ""} sur ${t}`,
  passMark: (n) => `Seuil de réussite : ${n} %`,
  retry: "Recommencer",
  attemptsLeft: (n) =>
    `${n} essai${n > 1 ? "s" : ""} restant${n > 1 ? "s" : ""}`,
  noAttemptLeft: "Plus d'essai disponible.",
  review: "Le détail",
  start: "Commencer",
  timed: (t) =>
    `Tu as ${t} pour répondre. Le temps démarre quand tu commences.`,
  timeLeft: "Temps restant",
  timeUp: "Temps écoulé : tes réponses sont corrigées.",
  noAnswer: "Sans réponse",
  gradeError: "La correction n'a pas abouti. Réessaie.",
};

const EN: QuizLabels = {
  question: (i, n) => `Question ${i} of ${n}`,
  points: (n) => `${n} pt${n > 1 ? "s" : ""}`,
  multiple: "Several answers possible",
  check: "Check",
  next: "Next question",
  finish: "See the result",
  checking: "Checking…",
  hint: "A hint",
  right: "Right",
  wrong: "Not quite",
  rightAnswer: "right answer",
  missed: "Also right",
  yourAnswer: "your answer",
  typeAnswer: "Your answer",
  true: "True",
  false: "False",
  passed: "Passed",
  failed: "Not yet",
  score: (e, t) => `${e} of ${t} point${t > 1 ? "s" : ""}`,
  passMark: (n) => `Pass mark: ${n} %`,
  retry: "Try again",
  attemptsLeft: (n) => `${n} attempt${n > 1 ? "s" : ""} left`,
  noAttemptLeft: "No attempt left.",
  review: "Details",
  start: "Start",
  timed: (t) => `You have ${t} to answer. The clock starts when you do.`,
  timeLeft: "Time left",
  timeUp: "Time is up: your answers are being graded.",
  noAnswer: "No answer",
  gradeError: "Grading failed. Try again.",
};

export type QuizCompletion = QuizResult & {
  attempt: number;
  answers: Record<string, string[]>;
  grades: Record<string, QuizGrade>;
};

export type QuizProps = {
  questions: QuizQuestion[];
  /** Grade in the browser from this key. It stays in memory and is never written to the page before an answer is checked. */
  answerKey?: Record<string, QuizKey>;
  /** Or grade each answer elsewhere (your server): the right answers then never reach the browser before an answer is checked. */
  grade?: (
    questionId: string,
    answer: string[],
  ) => QuizGrade | Promise<QuizGrade>;
  /** « each »: feedback after each question; « end »: all at once, at the end. */
  feedback?: "each" | "end";
  /** The pass mark in percent. */
  passMark?: number;
  /** How many attempts in all; 0 for no limit. */
  attempts?: number;
  /** A time limit in seconds; the quiz then waits for a Start. */
  timeLimit?: number;
  /** Shuffle the choices (a number seeds the order). */
  shuffle?: boolean | number;
  title?: string;
  onComplete?: (result: QuizCompletion) => void;
  locale?: "fr" | "en";
  labels?: Partial<QuizLabels>;
  className?: string;
};

const choicesOf = (q: QuizQuestion, t: QuizLabels): QuizChoice[] =>
  q.kind === "boolean"
    ? [
        { id: BOOLEAN_CHOICES.true, label: t.true },
        { id: BOOLEAN_CHOICES.false, label: t.false },
      ]
    : (q.choices ?? []);

const ANIM = `@keyframes dh-quiz-in{from{opacity:0;transform:translateY(6px)}}.dh-quiz-in{animation:dh-quiz-in .32s cubic-bezier(.2,.8,.2,1) both}@keyframes dh-quiz-ring{from{stroke-dashoffset:var(--c)}}.dh-quiz-ring{animation:dh-quiz-ring 1s cubic-bezier(.3,.8,.2,1) .1s both}@media (prefers-reduced-motion:reduce){.dh-quiz-in,.dh-quiz-ring{animation:none}}`;

/** A quiz with immediate or final feedback, hints, a pass mark, attempts and an optional time limit. */
export function Quiz({
  questions,
  answerKey,
  grade,
  feedback = "each",
  passMark = 70,
  attempts = 0,
  timeLimit,
  shuffle = false,
  title,
  onComplete,
  locale = "fr",
  labels,
  className,
}: QuizProps) {
  const t = { ...(locale === "en" ? EN : FR), ...labels };
  const [attempt, setAttempt] = React.useState(1);
  const [started, setStarted] = React.useState(!timeLimit);
  const [index, setIndex] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, string[]>>({});
  const [grades, setGrades] = React.useState<Record<string, QuizGrade>>({});
  const [hints, setHints] = React.useState<Set<string>>(new Set());
  const [checking, setChecking] = React.useState(false);
  const [error, setError] = React.useState("");
  const [result, setResult] = React.useState<QuizResult | null>(null);
  const [message, setMessage] = React.useState("");
  const [left, setLeft] = React.useState(timeLimit ?? 0);
  const deadline = React.useRef(0);
  const live = React.useRef<{
    answers: Record<string, string[]>;
    grades: Record<string, QuizGrade>;
    finish?: (
      g: Record<string, QuizGrade>,
      a: Record<string, string[]>,
    ) => Promise<void>;
  }>({ answers, grades });
  const heading = React.useRef<HTMLParagraphElement>(null);
  const id = React.useId();

  const q = questions[index];
  const choices = React.useMemo(() => {
    if (!q) return [];
    const list = choicesOf(q, t);
    if (!shuffle || q.kind === "boolean") return list;
    const seed =
      (typeof shuffle === "number" ? shuffle : 7) + attempt * 101 + index * 13;
    return shuffled(list, seed);
    // t only changes the labels of true/false
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, shuffle, attempt, index, locale]);
  const answer = q ? (answers[q.id] ?? []) : [];
  const shown = q ? grades[q.id] : undefined;
  const revealed = feedback === "each" && Boolean(shown);
  const last = index === questions.length - 1;

  const gradeOne = async (
    question: QuizQuestion,
    given: string[],
  ): Promise<QuizGrade> =>
    grade
      ? await grade(question.id, given)
      : gradeAnswer(question, answerKey?.[question.id], given);

  const finish = async (
    current: Record<string, QuizGrade>,
    given: Record<string, string[]>,
  ) => {
    setChecking(true);
    setError("");
    try {
      const all = { ...current };
      for (const question of questions)
        if (!all[question.id])
          all[question.id] = await gradeOne(question, given[question.id] ?? []);
      const r = quizScore(questions, all, passMark);
      setGrades(all);
      setResult(r);
      setMessage(`${r.passed ? t.passed : t.failed}. ${r.percent} %`);
      onComplete?.({ ...r, attempt, answers: given, grades: all });
    } catch {
      setError(t.gradeError);
    } finally {
      setChecking(false);
    }
  };

  React.useLayoutEffect(() => {
    live.current = { answers, grades, finish };
  });

  // The clock: computed from a deadline, so a throttled tab does not slow it down.
  React.useEffect(() => {
    if (!timeLimit || !started || result) return;
    deadline.current = Date.now() + left * 1000;
    let timer = 0;
    const tick = () => {
      const s = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        window.clearInterval(timer);
        setMessage(t.timeUp);
        void live.current.finish?.(live.current.grades, live.current.answers);
      }
    };
    timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
    // the deadline is set once per run; answers and grades are read from `live` when time is up
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLimit, started, result, attempt]);

  React.useEffect(() => {
    if (started && !result) heading.current?.focus({ preventScroll: true });
  }, [index, started, result]);

  const pick = (choiceId: string, on: boolean) => {
    if (!q || revealed) return;
    setAnswers((a) => {
      const cur = a[q.id] ?? [];
      const next =
        q.kind === "multiple"
          ? on
            ? [...cur.filter((c) => c !== choiceId), choiceId]
            : cur.filter((c) => c !== choiceId)
          : [choiceId];
      return { ...a, [q.id]: next };
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!q || checking) return;
    if (feedback === "each" && !revealed) {
      setChecking(true);
      setError("");
      try {
        const g = await gradeOne(q, answer);
        setGrades((all) => ({ ...all, [q.id]: g }));
        setMessage(g.correct ? t.right : t.wrong);
      } catch {
        setError(t.gradeError);
      } finally {
        setChecking(false);
      }
      return;
    }
    if (last) return finish(grades, answers);
    setIndex((i) => i + 1);
  };

  const retry = () => {
    setAttempt((a) => a + 1);
    setIndex(0);
    setAnswers({});
    setGrades({});
    setHints(new Set());
    setResult(null);
    setLeft(timeLimit ?? 0);
    setStarted(!timeLimit);
  };

  const remaining = attempts > 0 ? attempts - attempt : Infinity;

  return (
    <div
      data-slot="quiz"
      className={cn(
        "@container grid grid-cols-[minmax(0,1fr)] gap-4 rounded-xl bg-surface-1 p-4 text-foreground @lg:p-6",
        className,
      )}
    >
      <style>{ANIM}</style>
      {title && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-[13px] font-semibold">{title}</p>
          {timeLimit && started && !result ? (
            <Clock left={left} total={timeLimit} t={t} />
          ) : null}
        </div>
      )}

      {!started ? (
        <div className="grid justify-items-start gap-3 py-2">
          <p className="max-w-[52ch] text-[14px] leading-relaxed text-muted-foreground">
            {t.timed(formatClock(timeLimit ?? 0))}
          </p>
          <button
            type="button"
            className={PRIMARY}
            onClick={() => setStarted(true)}
          >
            <Icon.play className="size-3.5" />
            {t.start}
          </button>
        </div>
      ) : result ? (
        <Result
          result={result}
          questions={questions}
          answers={answers}
          grades={grades}
          passMark={passMark}
          remaining={remaining}
          onRetry={retry}
          t={t}
          locale={locale}
        />
      ) : q ? (
        <form
          key={`${attempt}-${q.id}`}
          onSubmit={submit}
          className="dh-quiz-in grid gap-4"
          aria-describedby={`${id}-progress`}
        >
          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-3">
              <p
                id={`${id}-progress`}
                className="font-mono text-[11.5px] text-muted-foreground tabular-nums"
              >
                {t.question(index + 1, questions.length)}
              </p>
              {!title && timeLimit ? (
                <Clock left={left} total={timeLimit} t={t} />
              ) : null}
            </div>
            <div aria-hidden="true" className="flex gap-1">
              {questions.map((x, i) => (
                <span
                  key={x.id}
                  className={cn(
                    "h-1 flex-1 rounded-full transition-colors duration-300 motion-reduce:transition-none",
                    i < index ||
                      (i === index && (revealed || answer.length > 0))
                      ? "bg-primary"
                      : "bg-surface-3",
                  )}
                />
              ))}
            </div>
          </div>

          <fieldset className="grid gap-3" disabled={checking}>
            <legend className="contents">
              <p
                ref={heading}
                tabIndex={-1}
                className="text-[17px] leading-snug font-semibold tracking-[-0.015em] outline-none @lg:text-[19px]"
              >
                {q.prompt}
              </p>
            </legend>
            {q.kind === "multiple" && (
              <p className="-mt-1 text-[12.5px] text-muted-foreground">
                {t.multiple}
              </p>
            )}

            {q.kind === "text" ? (
              <TextAnswer
                value={answer[0] ?? ""}
                onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: [v] }))}
                revealed={revealed}
                grade={shown}
                t={t}
              />
            ) : (
              <div
                className={cn(
                  "grid gap-1.5",
                  q.kind === "boolean" && "@md:grid-cols-2",
                )}
              >
                {choices.map((c, i) => (
                  <Choice
                    key={c.id}
                    choice={c}
                    index={i}
                    name={`${id}-${q.id}`}
                    multiple={q.kind === "multiple"}
                    checked={answer.includes(c.id)}
                    onChange={(on) => pick(c.id, on)}
                    revealed={revealed}
                    grade={shown}
                    t={t}
                  />
                ))}
              </div>
            )}
          </fieldset>

          {q.hint && !revealed && (
            <div>
              {hints.has(q.id) ? (
                <p className="flex gap-2 rounded-lg bg-surface-2 px-3 py-2.5 text-[13px] leading-relaxed text-muted-foreground">
                  <Icon.bulb className="mt-0.5 size-3.5 shrink-0" />
                  {q.hint}
                </p>
              ) : (
                <button
                  type="button"
                  className={cn(GHOST, "h-7 text-[12.5px]")}
                  onClick={() => setHints((h) => new Set(h).add(q.id))}
                >
                  <Icon.bulb className="size-3.5" />
                  {t.hint}
                </button>
              )}
            </div>
          )}

          {revealed && shown && <Feedback grade={shown} t={t} />}
          {error && (
            <p
              role="alert"
              className="text-[12.5px] text-[color-mix(in_oklab,var(--destructive),var(--foreground)_25%)]"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="submit"
              className={PRIMARY}
              disabled={
                checking ||
                (!revealed &&
                  (answer.length === 0 ||
                    (q.kind === "text" && !answer[0]?.trim())))
              }
            >
              {checking
                ? t.checking
                : feedback === "each" && !revealed
                  ? t.check
                  : last
                    ? t.finish
                    : t.next}
              {!checking && (revealed || feedback === "end") && (
                <Icon.arrowRight className="size-3.5" />
              )}
            </button>
          </div>
        </form>
      ) : null}
      <LiveRegion message={message} />
    </div>
  );
}

function Clock({
  left,
  total,
  t,
}: {
  left: number;
  total: number;
  t: QuizLabels;
}) {
  const low = left <= Math.min(60, total / 4);
  return (
    <span
      role="timer"
      aria-label={`${t.timeLeft} : ${formatClock(left)}`}
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 font-mono text-[12px] tabular-nums",
        !low && "bg-surface-2 text-muted-foreground",
      )}
      style={low ? tone("var(--destructive)") : undefined}
    >
      <Icon.clock className="size-3.5" />
      {formatClock(left)}
    </span>
  );
}

function Choice({
  choice,
  index,
  name,
  multiple,
  checked,
  onChange,
  revealed,
  grade,
  t,
}: {
  choice: QuizChoice;
  index: number;
  name: string;
  multiple: boolean;
  checked: boolean;
  onChange: (on: boolean) => void;
  revealed: boolean;
  grade?: QuizGrade;
  t: QuizLabels;
}) {
  // Right or wrong is only known, and only drawn, once the answer is checked.
  const right = revealed && Boolean(grade?.correctIds?.includes(choice.id));
  const wrong = revealed && checked && !right;
  const missed = right && !checked;
  return (
    <label
      className={cn(
        "group relative flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-surface-2/60 px-3.5 py-2.5 text-[14px] leading-snug transition-[background-color,box-shadow] duration-150 has-focus-visible:ring-2 has-focus-visible:ring-ring motion-reduce:transition-none",
        !revealed && "hover:bg-surface-2",
        !revealed &&
          checked &&
          "bg-[color-mix(in_oklab,var(--primary)_14%,var(--surface-2))] inset-ring-1 inset-ring-[color-mix(in_oklab,var(--primary)_55%,transparent)]",
        right &&
          checked &&
          "bg-[color-mix(in_oklab,var(--primary)_14%,var(--surface-2))]",
        missed &&
          "bg-transparent inset-ring-1 inset-ring-[color-mix(in_oklab,var(--primary)_50%,transparent)]",
        wrong &&
          "bg-[color-mix(in_oklab,var(--destructive)_12%,var(--surface-2))]",
        revealed && "cursor-default",
      )}
    >
      <input
        type={multiple ? "checkbox" : "radio"}
        name={name}
        value={choice.id}
        checked={checked}
        disabled={revealed}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          "grid size-6 shrink-0 place-items-center font-mono text-[11px] font-medium transition-colors duration-150 motion-reduce:transition-none",
          multiple ? "rounded-md" : "rounded-full",
          checked && !revealed
            ? "bg-primary text-primary-foreground"
            : "bg-surface-3 text-muted-foreground",
          (right || wrong) && "bg-transparent",
        )}
      >
        {right ? (
          <Rosette
            size={20}
            animate={!missed}
            className={missed ? "opacity-60" : undefined}
          />
        ) : wrong ? (
          <Icon.close className="size-3.5 text-[color-mix(in_oklab,var(--destructive),var(--foreground)_20%)]" />
        ) : checked && multiple ? (
          <Icon.check className="size-3.5" />
        ) : (
          String.fromCharCode(65 + index)
        )}
      </span>
      <span className="min-w-0 flex-1">{choice.label}</span>
      {missed && (
        <span className="shrink-0 text-[12px] font-medium text-muted-foreground">
          {multiple ? t.missed : t.right}
        </span>
      )}
      {right && !missed && <span className="sr-only">({t.rightAnswer})</span>}
      {wrong && (
        <span className="sr-only">
          ({t.yourAnswer}, {t.wrong})
        </span>
      )}
    </label>
  );
}

function TextAnswer({
  value,
  onChange,
  revealed,
  grade,
  t,
}: {
  value: string;
  onChange: (v: string) => void;
  revealed: boolean;
  grade?: QuizGrade;
  t: QuizLabels;
}) {
  return (
    <div className="grid gap-2">
      <label className="grid gap-1.5">
        <span className="sr-only">{t.typeAnswer}</span>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          readOnly={revealed}
          placeholder={t.typeAnswer}
          autoComplete="off"
          maxLength={200}
          className={cn(FIELD, "h-11 text-[14px]")}
          aria-invalid={revealed && grade && !grade.correct ? true : undefined}
        />
      </label>
      {revealed && grade && !grade.correct && grade.correctIds?.[0] && (
        <p className="text-[13px] text-muted-foreground">
          {t.rightAnswer} :{" "}
          <span className="font-medium text-foreground">
            {grade.correctIds[0]}
          </span>
        </p>
      )}
    </div>
  );
}

function Feedback({ grade, t }: { grade: QuizGrade; t: QuizLabels }) {
  return (
    <div
      className="dh-quiz-in grid gap-1 rounded-xl px-3.5 py-3"
      style={tone(grade.correct ? "var(--primary)" : "var(--destructive)")}
    >
      <p className="flex items-center gap-2 text-[13.5px] font-semibold">
        {grade.correct ? (
          <Rosette size={16} />
        ) : (
          <Icon.close className="size-3.5" />
        )}
        {grade.correct ? t.right : t.wrong}
      </p>
      {grade.explanation && (
        <p className="text-[13px] leading-relaxed text-foreground/85">
          {grade.explanation}
        </p>
      )}
    </div>
  );
}

function Result({
  result,
  questions,
  answers,
  grades,
  passMark,
  remaining,
  onRetry,
  t,
  locale,
}: {
  result: QuizResult;
  questions: QuizQuestion[];
  answers: Record<string, string[]>;
  grades: Record<string, QuizGrade>;
  passMark: number;
  remaining: number;
  onRetry: () => void;
  t: QuizLabels;
  locale: "fr" | "en";
}) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const labelOf = (q: QuizQuestion, ids: string[]) => {
    if (q.kind === "text") return ids[0] || t.noAnswer;
    const list = choicesOf(q, { ...(locale === "en" ? EN : FR), ...t });
    return ids.length
      ? ids.map((i) => list.find((c2) => c2.id === i)?.label ?? i).join(", ")
      : t.noAnswer;
  };
  return (
    <div className="dh-quiz-in grid gap-6">
      <div className="flex flex-col items-center gap-4 text-center @md:flex-row @md:text-left">
        <div className="relative grid size-24 shrink-0 place-items-center">
          <svg
            viewBox="0 0 80 80"
            className="absolute inset-0 -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="40"
              cy="40"
              r={r}
              fill="none"
              stroke="var(--surface-3)"
              strokeWidth="6"
            />
            <circle
              className="dh-quiz-ring"
              cx="40"
              cy="40"
              r={r}
              fill="none"
              stroke={result.passed ? "var(--primary)" : "var(--brand-2)"}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * (1 - result.percent / 100)}
              style={{ "--c": c } as React.CSSProperties}
            />
          </svg>
          <span className="font-mono text-[22px] font-semibold tabular-nums">
            {result.percent}%
          </span>
        </div>
        <div className="grid gap-1">
          <p className="flex items-center justify-center gap-2 text-[20px] font-semibold tracking-[-0.02em] @md:justify-start">
            {result.passed && <Rosette size={22} animate />}
            {result.passed ? t.passed : t.failed}
          </p>
          <p className="text-[13.5px] text-muted-foreground">
            {t.score(result.earned, result.total)} · {t.passMark(passMark)}
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2 @md:justify-start">
            {remaining > 0 ? (
              <button type="button" className={SECONDARY} onClick={onRetry}>
                <Icon.restart className="size-3.5" />
                {t.retry}
              </button>
            ) : null}
            {Number.isFinite(remaining) && (
              <span className="text-[12.5px] text-muted-foreground">
                {remaining > 0 ? t.attemptsLeft(remaining) : t.noAttemptLeft}
              </span>
            )}
          </div>
        </div>
      </div>

      <section aria-label={t.review} className="grid gap-1.5">
        {questions.map((q, i) => {
          const g = grades[q.id];
          return (
            <details
              key={q.id}
              className="group rounded-xl bg-surface-2/60 [&_summary::-webkit-details-marker]:hidden"
            >
              <summary
                className={cn(
                  FOCUS,
                  "flex cursor-pointer list-none items-center gap-3 rounded-xl px-3.5 py-3 text-[13.5px]",
                )}
              >
                <span className="grid size-5 shrink-0 place-items-center">
                  {g?.correct ? (
                    <Rosette size={16} />
                  ) : (
                    <Icon.close className="size-3.5 text-[color-mix(in_oklab,var(--destructive),var(--foreground)_20%)]" />
                  )}
                </span>
                <span className="font-mono text-[11.5px] text-muted-foreground tabular-nums">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1 leading-snug">{q.prompt}</span>
                <span className="sr-only">
                  {g?.correct ? t.right : t.wrong}
                </span>
                <Icon.chevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
              </summary>
              <div className="grid gap-1.5 px-3.5 pb-3.5 pl-[52px] text-[13px] leading-relaxed">
                <p>
                  <span className="text-muted-foreground">
                    {t.yourAnswer} :{" "}
                  </span>
                  {labelOf(q, answers[q.id] ?? [])}
                </p>
                {!g?.correct && g?.correctIds?.length ? (
                  <p>
                    <span className="text-muted-foreground">
                      {t.rightAnswer} :{" "}
                    </span>
                    {labelOf(q, g.correctIds)}
                  </p>
                ) : null}
                {g?.explanation && (
                  <p className="text-muted-foreground">{g.explanation}</p>
                )}
              </div>
            </details>
          );
        })}
      </section>
    </div>
  );
}
