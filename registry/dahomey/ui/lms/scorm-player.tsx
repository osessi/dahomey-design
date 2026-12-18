/*
 * A SCORM 1.2 / 2004 player. The package runs in a frame sandboxed to scripts only, on an opaque
 * origin: it cannot read the page, its cookies or its storage. A small runtime injected in front
 * of the package answers its API calls and reports every change by message; the player checks
 * each message, keeps the learner's data, resumes where they left off, saves through your
 * callback and moves between the package's SCOs. Nothing is sent anywhere by the player.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  applySetValue,
  buildSrcdoc,
  packageBase,
  readNavRequest,
  readScormMessage,
  SCORM_SANDBOX,
  scormStatus,
  type ScormData,
  type ScormStatus,
  type ScormVersion,
} from "@/components/dahomey/lms/lms-core";
import {
  FOCUS,
  GHOST,
  Icon,
  LiveRegion,
  ProgressRing,
  Rosette,
  SECONDARY,
  tone,
} from "@/components/dahomey/lms/lms-ui";

export type ScormSco = {
  id: string;
  title: string;
  /** The SCO's launch page. */ src: string;
};

export type ScormPlayerLabels = {
  contents: string;
  chapter: (i: number, n: number) => string;
  previous: string;
  next: string;
  restart: string;
  fullscreen: string;
  exitFullscreen: string;
  log: string;
  loading: string;
  error: string;
  retry: string;
  status: {
    notAttempted: string;
    incomplete: string;
    completed: string;
    passed: string;
    failed: string;
  };
  logEmpty: string;
  logCaption: string;
  frameTitle: (title: string) => string;
  moved: (title: string) => string;
};

const FR: ScormPlayerLabels = {
  contents: "Sommaire",
  chapter: (i, n) => `Chapitre ${i} sur ${n}`,
  previous: "Chapitre précédent",
  next: "Chapitre suivant",
  restart: "Recommencer le chapitre",
  fullscreen: "Plein écran",
  exitFullscreen: "Quitter le plein écran",
  log: "Échanges SCORM",
  loading: "Chargement du module…",
  error: "Le module n'a pas pu être chargé.",
  retry: "Réessayer",
  status: {
    notAttempted: "Non commencé",
    incomplete: "En cours",
    completed: "Terminé",
    passed: "Réussi",
    failed: "Échoué",
  },
  logEmpty:
    "Aucun échange pour l'instant : chaque écriture du module s'affiche ici.",
  logCaption:
    "Échanges entre le module et le lecteur, du plus récent au plus ancien",
  frameTitle: (t) => `Module : ${t}`,
  moved: (t) => `Chapitre ouvert : ${t}`,
};

const EN: ScormPlayerLabels = {
  contents: "Contents",
  chapter: (i, n) => `Chapter ${i} of ${n}`,
  previous: "Previous chapter",
  next: "Next chapter",
  restart: "Restart the chapter",
  fullscreen: "Full screen",
  exitFullscreen: "Exit full screen",
  log: "SCORM calls",
  loading: "Loading the module…",
  error: "The module could not be loaded.",
  retry: "Try again",
  status: {
    notAttempted: "Not started",
    incomplete: "In progress",
    completed: "Completed",
    passed: "Passed",
    failed: "Failed",
  },
  logEmpty: "No call yet: every write of the module shows here.",
  logCaption: "Calls between the module and the player, newest first",
  frameTitle: (t) => `Module: ${t}`,
  moved: (t) => `Chapter opened: ${t}`,
};

export type ScormPlayerProps = {
  /** The launch page of a single-SCO package. */
  src?: string;
  /** The SCOs of a package that holds several: the player shows their contents and moves between them. */
  scos?: ScormSco[];
  version?: ScormVersion;
  title: string;
  /** Who the package is told the learner is (cmi.learner_id / learner_name). Empty by default. */
  learner?: { id: string; name: string };
  /** Saved data to resume from, by SCO id (« main » for a single SCO). */
  data?: Record<string, ScormData>;
  /** Called when the package commits, terminates, or a moment after it writes: save the data here. */
  onCommit?: (scoId: string, data: ScormData) => void;
  onStatusChange?: (scoId: string, status: ScormStatus) => void;
  /** « package » (default) lets the package load only from its own folder; « open » lifts that rule. */
  network?: "package" | "open";
  /** Shows the calls the package makes, for checking a package. */
  showLog?: boolean;
  height?: number | string;
  locale?: "fr" | "en";
  labels?: Partial<ScormPlayerLabels>;
  className?: string;
};

type LogLine = {
  id: number;
  time: string;
  kind: "read" | "write" | "call";
  key: string;
  value: string;
};

const MAIN = "main";
const randomId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
const readTheme = (): "light" | "dark" =>
  typeof document !== "undefined" &&
  document.documentElement.classList.contains("dark")
    ? "dark"
    : "light";
const IDENT: Record<ScormVersion, [string, string, string, string]> = {
  "1.2": [
    "cmi.core.student_id",
    "cmi.core.student_name",
    "cmi.core.lesson_status",
    "cmi.core.entry",
  ],
  "2004": [
    "cmi.learner_id",
    "cmi.learner_name",
    "cmi.completion_status",
    "cmi.entry",
  ],
};

/** Plays a SCORM package in a sandboxed frame, with contents, resume, status and saving through callbacks. */
export function ScormPlayer({
  src,
  scos,
  version = "2004",
  title,
  learner = { id: "", name: "" },
  data,
  onCommit,
  onStatusChange,
  network = "package",
  showLog = false,
  height = 560,
  locale = "fr",
  labels,
  className,
}: ScormPlayerProps) {
  const t = { ...(locale === "en" ? EN : FR), ...labels };
  const list = React.useMemo<ScormSco[]>(
    () => (scos && scos.length ? scos : [{ id: MAIN, title, src: src ?? "" }]),
    [scos, src, title],
  );
  const multi = list.length > 1;
  const [index, setIndex] = React.useState(0);
  const sco = list[Math.min(index, list.length - 1)];

  const store = React.useRef<Record<string, ScormData>>({ ...data });
  const [statuses, setStatuses] = React.useState<Record<string, ScormStatus>>(
    () =>
      Object.fromEntries(
        list.map((s) => [s.id, scormStatus(data?.[s.id] ?? {}, version)]),
      ),
  );
  const [reload, setReload] = React.useState(0);
  // One launch per SCO, version, policy and restart: its channel, its page, and whether it failed or loaded.
  const launchKey = `${sco.id}|${sco.src}|${version}|${network}|${showLog}|${reload}`;
  const [launch, setLaunch] = React.useState<{
    key: string;
    channel: string;
    srcdoc: string | null;
    failed: boolean;
  }>({ key: "", channel: "", srcdoc: null, failed: false });
  const [loadedKey, setLoadedKey] = React.useState("");
  const current = launch.key === launchKey;
  const srcdoc = current ? launch.srcdoc : null;
  const channel = current ? launch.channel : "";
  const phase: "loading" | "ready" | "error" = !current
    ? "loading"
    : launch.failed
      ? "error"
      : loadedKey === launchKey
        ? "ready"
        : "loading";
  const [log, setLog] = React.useState<LogLine[]>([]);
  const [logOpen, setLogOpen] = React.useState(false);
  const [tocOpen, setTocOpen] = React.useState(false);
  const [fullscreen, setFullscreen] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const frame = React.useRef<HTMLIFrameElement>(null);
  const box = React.useRef<HTMLDivElement>(null);
  const pending = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const logId = React.useRef(0);

  const latest = React.useRef({
    onCommit,
    onStatusChange,
    index,
    list,
    version,
    t,
    statuses,
  });
  React.useLayoutEffect(() => {
    latest.current = {
      onCommit,
      onStatusChange,
      index,
      list,
      version,
      t,
      statuses,
    };
  });

  const flush = React.useCallback((id: string) => {
    if (pending.current) clearTimeout(pending.current);
    pending.current = null;
    latest.current.onCommit?.(id, { ...(store.current[id] ?? {}) });
  }, []);

  const go = React.useCallback(
    (next: number) => {
      const { list: l } = latest.current;
      if (next < 0 || next >= l.length || next === latest.current.index) return;
      flush(l[latest.current.index].id);
      setIndex(next);
      setMessage(latest.current.t.moved(l[next].title));
    },
    [flush],
  );

  // Load the SCO's launch page and put the runtime in front of it.
  React.useEffect(() => {
    let gone = false;
    const id = randomId();
    const key = launchKey;
    const url = new URL(sco.src, window.location.href).toString();
    fetch(url, { credentials: "same-origin", referrerPolicy: "no-referrer" })
      .then((r) =>
        r.ok ? r.text() : Promise.reject(new Error(String(r.status))),
      )
      .then((html) => {
        if (gone) return;
        const { index: i, list: l } = latest.current;
        const doc = buildSrcdoc(html, {
          base: packageBase(url, window.location.href),
          network,
          init: {
            channel: id,
            host: window.location.origin,
            version,
            cmi: store.current[sco.id] ?? {},
            learner,
            nav: { next: i < l.length - 1, previous: i > 0 },
            theme: readTheme(),
            log: showLog,
          },
        });
        setLaunch({ key, channel: id, srcdoc: doc, failed: false });
      })
      .catch(
        () =>
          !gone && setLaunch({ key, channel: id, srcdoc: null, failed: true }),
      );
    return () => {
      gone = true;
    };
    // learner is read at launch only: a new learner means a new launch through `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [launchKey]);

  // Listen to the frame: only its own window, only on its channel, only well-formed calls.
  React.useEffect(() => {
    if (!channel) return;
    const note = (kind: LogLine["kind"], key: string, value = "") => {
      if (!showLog) return;
      setLog((l) =>
        [
          {
            id: ++logId.current,
            time: new Date().toLocaleTimeString(
              locale === "en" ? "en-GB" : "fr-FR",
            ),
            kind,
            key,
            value: value.slice(0, 300),
          },
          ...l,
        ].slice(0, 200),
      );
    };
    const onMessage = (e: MessageEvent) => {
      if (!frame.current || e.source !== frame.current.contentWindow) return;
      const call = readScormMessage(e.data, channel);
      if (!call) return;
      const { version: v, list: l, index: i } = latest.current;
      const id = l[i].id;
      const cur = store.current[id] ?? {};
      if (call.method === "GetValue") return note("read", call.args[0]);
      note(
        call.method === "SetValue" ? "write" : "call",
        call.method === "SetValue" ? call.args[0] : call.method,
        call.method === "SetValue" ? call.args[1] : "",
      );
      if (call.method === "Initialize") {
        const [idKey, nameKey, statusKey, entryKey] = IDENT[v];
        store.current[id] = {
          ...cur,
          [idKey]: learner.id,
          [nameKey]: learner.name,
          [statusKey]: cur[statusKey] || "not attempted",
          [entryKey]: cur["cmi.suspend_data"] ? "resume" : "ab-initio",
        };
        return;
      }
      if (call.method === "SetValue") {
        const next = applySetValue(cur, call.args[0], call.args[1] ?? "");
        if (!next) return;
        store.current[id] = next;
        const status = scormStatus(next, v);
        const prev = latest.current.statuses[id];
        if (
          !prev ||
          prev.completion !== status.completion ||
          prev.success !== status.success ||
          prev.score !== status.score ||
          prev.progress !== status.progress
        ) {
          latest.current.statuses = {
            ...latest.current.statuses,
            [id]: status,
          };
          setStatuses((s) => ({ ...s, [id]: status }));
          latest.current.onStatusChange?.(id, status);
        }
        if (pending.current) clearTimeout(pending.current);
        pending.current = setTimeout(() => flush(id), 1500);
        return;
      }
      if (call.method === "Commit") return flush(id);
      if (call.method === "Terminate") {
        flush(id);
        const nav = readNavRequest(call.args[1]);
        // Let the content finish its Terminate before the frame is replaced.
        if (nav?.kind === "continue") setTimeout(() => go(i + 1), 0);
        else if (nav?.kind === "previous") setTimeout(() => go(i - 1), 0);
        else if (nav?.kind === "choice") {
          const target = l.findIndex((s) => s.id === nav.target);
          if (target >= 0) setTimeout(() => go(target), 0);
        }
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [channel, showLog, locale, learner, flush, go]);

  // Tell the frame when the site's theme changes; save what is pending when the page goes away.
  React.useEffect(() => {
    const send = () =>
      frame.current?.contentWindow?.postMessage(
        { __dhScorm: channel, theme: readTheme() },
        "*",
      );
    const mo = new MutationObserver(send);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    const leave = () =>
      pending.current && flush(latest.current.list[latest.current.index].id);
    const hidden = () => document.visibilityState === "hidden" && leave();
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      mo.disconnect();
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", hidden);
      leave();
    };
  }, [channel, flush]);

  React.useEffect(() => {
    const on = () => setFullscreen(document.fullscreenElement === box.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen?.();
    else void box.current?.requestFullscreen?.();
  };

  const restart = () => {
    if (pending.current) clearTimeout(pending.current);
    pending.current = null;
    store.current[sco.id] = {};
    latest.current.onCommit?.(sco.id, {});
    const status = scormStatus({}, version);
    setStatuses((s) => ({ ...s, [sco.id]: status }));
    onStatusChange?.(sco.id, status);
    setReload((n) => n + 1);
  };

  const status = statuses[sco.id] ?? scormStatus({}, version);

  return (
    <div
      ref={box}
      data-slot="scorm-player"
      className={cn(
        "@container flex flex-col overflow-hidden rounded-xl bg-surface-1 text-foreground",
        fullscreen && "rounded-none",
        className,
      )}
      style={fullscreen ? { height: "100%" } : undefined}
    >
      <div className="flex min-h-12 flex-wrap items-center gap-x-2 gap-y-1 px-2.5 py-1.5">
        {multi && (
          <button
            type="button"
            className={cn(GHOST, "@3xl:hidden")}
            aria-expanded={tocOpen}
            onClick={() => setTocOpen((o) => !o)}
          >
            <Icon.list className="size-3.5" />
            {t.contents}
          </button>
        )}
        <div className="flex min-w-[min(100%,20rem)] flex-1 items-center gap-2.5 px-1">
          <span
            aria-hidden="true"
            className="hidden size-7 shrink-0 place-items-center rounded-lg @md:grid"
            style={tone("var(--brand-2)")}
          >
            <Icon.package className="size-3.5" />
          </span>
          <p className="min-w-0 truncate text-[13px]">
            <span className="font-semibold">{title}</span>
            {multi && (
              <span className="text-muted-foreground"> · {sco.title}</span>
            )}
          </p>
          <StatusPill status={status} t={t} />
        </div>
        <div className="ml-auto flex items-center gap-0.5">
          {multi && (
            <>
              <button
                type="button"
                className={cn(GHOST, "size-8 px-0")}
                aria-label={t.previous}
                disabled={index === 0}
                onClick={() => go(index - 1)}
              >
                <Icon.chevronLeft className="size-4" />
              </button>
              <span className="hidden px-1 font-mono text-[11.5px] text-muted-foreground tabular-nums @lg:inline">
                {index + 1} / {list.length}
              </span>
              <button
                type="button"
                className={cn(SECONDARY, "h-8 px-2.5")}
                disabled={index >= list.length - 1}
                onClick={() => go(index + 1)}
              >
                <span className="hidden @lg:inline">{t.next}</span>
                <span className="sr-only @lg:hidden">{t.next}</span>
                <Icon.chevronRight className="size-4" />
              </button>
            </>
          )}
          {showLog && (
            <button
              type="button"
              className={cn(
                GHOST,
                "size-8 px-0",
                logOpen && "bg-surface-2 text-foreground",
              )}
              aria-label={t.log}
              aria-pressed={logOpen}
              onClick={() => setLogOpen((o) => !o)}
            >
              <Icon.terminal className="size-4" />
            </button>
          )}
          <button
            type="button"
            className={cn(GHOST, "size-8 px-0")}
            aria-label={t.restart}
            onClick={restart}
          >
            <Icon.restart className="size-4" />
          </button>
          <button
            type="button"
            className={cn(GHOST, "size-8 px-0")}
            aria-label={fullscreen ? t.exitFullscreen : t.fullscreen}
            onClick={toggleFullscreen}
          >
            {fullscreen ? (
              <Icon.exitFullscreen className="size-4" />
            ) : (
              <Icon.fullscreen className="size-4" />
            )}
          </button>
        </div>
      </div>

      <div
        className={cn("relative flex min-h-0", fullscreen && "flex-1")}
        style={fullscreen ? undefined : { height }}
      >
        {multi && (
          <nav
            aria-label={t.contents}
            className={cn(
              "w-60 shrink-0 overflow-y-auto bg-surface-1 p-2",
              tocOpen
                ? "absolute inset-y-0 left-0 z-10 shadow-[8px_0_24px_-12px_rgb(0_0_0/0.4)]"
                : "hidden",
              "@3xl:static @3xl:block @3xl:shadow-none",
            )}
          >
            <ol className="grid gap-0.5">
              {list.map((s, i) => {
                const st = statuses[s.id];
                const done =
                  st?.completion === "completed" || st?.success === "passed";
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      aria-current={i === index ? "step" : undefined}
                      onClick={() => {
                        go(i);
                        setTocOpen(false);
                      }}
                      className={cn(
                        FOCUS,
                        "flex w-full cursor-pointer items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] leading-snug text-muted-foreground transition-colors duration-150 hover:bg-surface-2 hover:text-foreground motion-reduce:transition-none",
                        i === index &&
                          "bg-surface-2 font-medium text-foreground",
                      )}
                    >
                      <span className="mt-px grid size-5 shrink-0 place-items-center">
                        {done ? (
                          <Rosette size={16} />
                        ) : st?.completion === "incomplete" ? (
                          <ProgressRing ratio={st.progress ?? 0.4} size={16} />
                        ) : (
                          <span className="font-mono text-[11px] tabular-nums">
                            {i + 1}
                          </span>
                        )}
                      </span>
                      <span className="min-w-0">{s.title}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}
        <div className="relative min-w-0 flex-1 bg-background">
          {srcdoc && (
            <iframe
              key={`${sco.id}-${reload}`}
              ref={frame}
              title={t.frameTitle(multi ? sco.title : title)}
              srcDoc={srcdoc}
              sandbox={SCORM_SANDBOX}
              referrerPolicy="no-referrer"
              allow="autoplay"
              onLoad={() => setLoadedKey(launchKey)}
              className={cn(
                "absolute inset-0 size-full border-0 transition-opacity duration-300 motion-reduce:transition-none",
                phase === "ready" ? "opacity-100" : "opacity-0",
              )}
            />
          )}
          {phase !== "ready" && (
            <div className="absolute inset-0 grid place-items-center p-6 text-center">
              {phase === "loading" ? (
                <p
                  role="status"
                  className="flex items-center gap-2 text-[13px] text-muted-foreground"
                >
                  <svg
                    viewBox="0 0 16 16"
                    aria-hidden="true"
                    className="size-4 animate-spin motion-reduce:animate-none"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                  >
                    <path d="M8 2a6 6 0 1 0 6 6" />
                  </svg>
                  {t.loading}
                </p>
              ) : (
                <div role="alert" className="grid justify-items-center gap-3">
                  <Icon.warning className="size-5 text-muted-foreground" />
                  <p className="text-[13px]">{t.error}</p>
                  <button
                    type="button"
                    className={SECONDARY}
                    onClick={() => setReload((n) => n + 1)}
                  >
                    {t.retry}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showLog && logOpen && (
        <div className="max-h-56 overflow-y-auto bg-surface-2/60 px-3 py-2.5">
          {log.length === 0 ? (
            <p className="py-2 text-[12px] text-muted-foreground">
              {t.logEmpty}
            </p>
          ) : (
            <table className="w-full font-mono text-[11.5px]">
              <caption className="sr-only">{t.logCaption}</caption>
              <tbody>
                {log.map((l) => (
                  <tr key={l.id} className="align-top">
                    <td className="py-0.5 pr-3 whitespace-nowrap text-muted-foreground">
                      {l.time}
                    </td>
                    <td className="py-0.5 pr-3">
                      <span
                        className="rounded px-1.5 py-px text-[10.5px]"
                        style={tone(
                          l.kind === "write"
                            ? "var(--primary)"
                            : l.kind === "read"
                              ? "var(--brand-3)"
                              : "var(--brand-2)",
                        )}
                      >
                        {l.kind === "write"
                          ? "set"
                          : l.kind === "read"
                            ? "get"
                            : "api"}
                      </span>
                    </td>
                    <td className="py-0.5 pr-3 text-muted-foreground">
                      {l.key}
                    </td>
                    <td className="py-0.5 break-all">{l.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
      <LiveRegion message={message} />
    </div>
  );
}

function StatusPill({
  status,
  t,
}: {
  status: ScormStatus;
  t: ScormPlayerLabels;
}) {
  const pct =
    status.score !== undefined ? ` · ${Math.round(status.score * 100)} %` : "";
  const base =
    "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-medium whitespace-nowrap";
  if (status.success === "passed")
    return (
      <span className={base} style={tone("var(--primary)")}>
        <Rosette size={13} />
        {t.status.passed}
        {pct}
      </span>
    );
  if (status.success === "failed")
    return (
      <span className={base} style={tone("var(--destructive)")}>
        {t.status.failed}
        {pct}
      </span>
    );
  if (status.completion === "completed")
    return (
      <span className={base} style={tone("var(--primary)")}>
        <Rosette size={13} />
        {t.status.completed}
      </span>
    );
  if (status.completion === "incomplete")
    return (
      <span className={base} style={tone("var(--brand-2)")}>
        <ProgressRing ratio={status.progress ?? 0.4} size={13} />
        {t.status.incomplete}
        {status.progress !== undefined
          ? ` · ${Math.round(status.progress * 100)} %`
          : ""}
      </span>
    );
  return (
    <span className={cn(base, "bg-surface-2 text-muted-foreground")}>
      {t.status.notAttempted}
    </span>
  );
}
