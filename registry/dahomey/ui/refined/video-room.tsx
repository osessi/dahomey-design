"use client";

import { Dialog } from "@base-ui/react/dialog";
import * as React from "react";
import { cn } from "@/lib/utils";
import { attendance } from "@/components/dahomey/refined/kit-core";
import { formatElapsed } from "@/components/dahomey/refined/refined-core";
import { FOCUS, Initials, useOnScreen, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type RoomParticipant = {
  id: string;
  name: string;
  role?: string;
  /** A picture for the tile when the camera is off (an avatar, a bot). */
  picture?: string;
  muted?: boolean;
  hand?: boolean;
  host?: boolean;
  /** Join and leave times (ms epoch), for the connection report. */
  sessions?: { join: number; leave: number }[];
  /** 0 to 3 bars. */
  quality?: number;
};

export type RoomMessage = { id: string; author: string; text: string; at: string };

const TEXT = {
  fr: {
    live: "En direct",
    people: (n: number) => `${n} participants`,
    report: "Rapport de connexion",
    reportText: (start: string, length: string) => `Séance commencée à ${start}, durée ${length}. Présence calculée sur les connexions réelles.`,
    mic: "Micro",
    cam: "Caméra",
    hand: "Lever la main",
    chat: "Discussion",
    list: "Participants",
    leave: "Quitter",
    muted: "micro coupé",
    speaking: "parle",
    handUp: "main levée",
    host: "Animateur",
    presenting: (n: string) => `${n} présente`,
    send: "Envoyer",
    message: "Écrire à tous",
    you: "Toi",
    controls: "Commandes de la séance",
    rail: "Vignettes",
    col: { name: "Participant", join: "Arrivée", leave: "Départ", time: "Durée", share: "Présence", joins: "Connexions", quality: "Réseau" },
    close: "Fermer",
    q: ["Coupé", "Faible", "Correct", "Bon"],
  },
  en: {
    live: "Live",
    people: (n: number) => `${n} people`,
    report: "Connection report",
    reportText: (start: string, length: string) => `Session started at ${start}, length ${length}. Attendance comes from actual connections.`,
    mic: "Microphone",
    cam: "Camera",
    hand: "Raise hand",
    chat: "Chat",
    list: "People",
    leave: "Leave",
    muted: "muted",
    speaking: "speaking",
    handUp: "hand raised",
    host: "Host",
    presenting: (n: string) => `${n} is presenting`,
    send: "Send",
    message: "Message everyone",
    you: "You",
    controls: "Session controls",
    rail: "Tiles",
    col: { name: "Participant", join: "Joined", leave: "Left", time: "Time", share: "Attendance", joins: "Joins", quality: "Network" },
    close: "Close",
    q: ["Off", "Poor", "Fair", "Good"],
  },
};

function Tile({ p, speaking, large, you, t }: { p: RoomParticipant; speaking: boolean; large?: boolean; you?: boolean; t: (typeof TEXT)["fr"] }) {
  return (
    <div
      className={cn(
        "relative grid place-items-center overflow-hidden rounded-lg bg-[#1d1f18] transition-shadow duration-200 motion-reduce:transition-none",
        speaking ? "shadow-[inset_0_0_0_2px_var(--primary)]" : "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]",
        large ? "size-full" : "aspect-[4/3] w-full pb-5",
      )}
    >
      {p.picture ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.picture} alt="" className={cn("object-contain", large ? "size-2/3" : "size-14")} />
      ) : (
        <Initials name={p.name} size={large ? 88 : 36} />
      )}
      <span className="absolute bottom-1.5 left-1.5 flex max-w-[calc(100%-12px)] items-center gap-1.5 rounded-md bg-[#0d0e0b]/80 px-1.5 py-0.5 text-[11px] text-[#f5f6f0]">
        {p.muted ? (
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3 shrink-0 text-[#e0692b]">
            <path
              d="M6 3.5a2 2 0 0 1 4 0V8M10 8.6A2 2 0 0 1 6 8V6.5M3.5 7.5a4.5 4.5 0 0 0 7.6 3.2M12.5 7.5c0 .5-.1 1-.2 1.4M8 12v2.5M2.5 2.5l11 11"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        ) : speaking ? (
          <span aria-hidden="true" className="flex h-3 items-end gap-px">
            {[0.5, 1, 0.7].map((h, i) => (
              <span key={i} className="w-[2px] rounded-full bg-primary motion-safe:animate-pulse" style={{ height: `${h * 100}%`, animationDelay: `${i * 120}ms` }} />
            ))}
          </span>
        ) : null}
        <span className="truncate">
          {p.name}
          {you ? ` (${t.you})` : ""}
        </span>
        <span className="sr-only">
          {p.muted ? `, ${t.muted}` : speaking ? `, ${t.speaking}` : ""}
          {p.hand ? `, ${t.handUp}` : ""}
        </span>
      </span>
      {p.hand ? (
        <span aria-hidden="true" className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-md bg-primary text-primary-foreground">
          <svg viewBox="0 0 16 16" className="size-3.5">
            <path
              d="M5 8V3.8a1 1 0 0 1 2 0V7.5V2.8a1 1 0 0 1 2 0v4.7V3.5a1 1 0 0 1 2 0v5.3l.6-1a1 1 0 0 1 1.7 1l-2 3.6A3.5 3.5 0 0 1 8.3 14H8a3.5 3.5 0 0 1-3.5-3.5V8a.25.25 0 0 1 .5 0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      ) : null}
    </div>
  );
}

const ICON = {
  mic: "M6 3.5a2 2 0 0 1 4 0V8a2 2 0 0 1-4 0zM3.5 7.5a4.5 4.5 0 0 0 9 0M8 12v2.5",
  cam: "M2 4.5h8.5v7H2zM10.5 7l3.5-2v6l-3.5-2",
  hand: "M5 8V3.8a1 1 0 0 1 2 0V7.5V2.8a1 1 0 0 1 2 0v4.7V3.5a1 1 0 0 1 2 0v5.3l.6-1a1 1 0 0 1 1.7 1l-2 3.6A3.5 3.5 0 0 1 8.3 14H8a3.5 3.5 0 0 1-3.5-3.5V8",
  chat: "M2.5 3h11v7.5H7l-3 2.5v-2.5H2.5z",
  list: "M6 6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM2 13a4 4 0 0 1 8 0M11 7a1.7 1.7 0 1 0 0-3.4M12 13h2a3.3 3.3 0 0 0-3-3.3",
  leave: "M6.5 3H3v10h3.5M10 5l3 3-3 3M13 8H6.5",
};

/**
 * A virtual classroom: a top bar (title, live clock, head count, connection report), a stage
 * (the shared screen, or the person speaking), a rail of tiles (the speaker outlined in the theme
 * colour, a muted mark, raised hands), a side panel for the chat or the people, and a control bar
 * of toggle buttons. The report opens a dialog with each person's arrival, departure, time,
 * attendance and network. No media here: wire your video SDK into the tiles.
 */
export function VideoRoom({
  title,
  participants,
  me,
  startedAt,
  endedAt,
  screen,
  messages = [],
  speakingId,
  onLeave,
  locale = "fr",
  className,
}: {
  title: string;
  participants: RoomParticipant[];
  /** The id of the current user's participant. */
  me: string;
  /** When the session started (ms epoch). */
  startedAt: number;
  /** For the report: when it ended, now by default. */
  endedAt?: number;
  /** A shared screen on the stage. */
  screen?: { by: string; image: string; alt: string };
  messages?: RoomMessage[];
  /** Who speaks (controlled); otherwise the demo voice moves between unmuted people. */
  speakingId?: string;
  onLeave?: () => void;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const tag = locale === "fr" ? "fr-FR" : "en-GB";
  const ref = React.useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(ref, 0.2);
  const reduced = useReducedMotionPref();
  const [people, setPeople] = React.useState(participants);
  const [cam, setCam] = React.useState(false);
  const [panel, setPanel] = React.useState<"chat" | "list" | null>(null);
  const [chat, setChat] = React.useState(messages);
  const [draft, setDraft] = React.useState("");
  const [report, setReport] = React.useState(false);
  const [now, setNow] = React.useState(() => Date.now());
  const [turn, setTurn] = React.useState(0);
  const id = React.useId();

  React.useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  React.useEffect(() => {
    if (speakingId || reduced || !onScreen) return;
    const timer = window.setInterval(() => setTurn((n) => n + 1), 3200);
    return () => window.clearInterval(timer);
  }, [speakingId, reduced, onScreen]);

  const self = people.find((p) => p.id === me);
  const voices = people.filter((p) => !p.muted && p.id !== me);
  const speaker = speakingId ?? voices[turn % Math.max(1, voices.length)]?.id;
  const update = (fn: (p: RoomParticipant) => RoomParticipant) => setPeople((l) => l.map((p) => (p.id === me ? fn(p) : p)));
  const stagePerson = people.find((p) => p.id === speaker) ?? people[0];

  const control = (on: boolean, danger?: boolean) =>
    cn(
      "grid size-10 place-items-center rounded-full transition-colors motion-reduce:transition-none sm:size-11",
      danger ? "bg-destructive text-white hover:opacity-90" : on ? "bg-[#f5f6f0] text-[#0d0e0b]" : "bg-white/[0.08] text-[#f5f6f0] hover:bg-white/[0.14]",
      "outline-none focus-visible:ring-2 focus-visible:ring-[#f5f6f0]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0e0b]",
    );
  const icon = (d: string, off?: boolean) => (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
      {off ? <path d="M2.5 2.5l11 11" /> : null}
    </svg>
  );

  const end = endedAt ?? now;
  const startLabel = new Date(startedAt).toLocaleTimeString(tag, { hour: "2-digit", minute: "2-digit" });

  return (
    <div
      ref={ref}
      // A room is dark in either theme: its own tokens, so avatars and hairlines read on it.
      style={{ "--foreground": "#f5f6f0", "--muted-foreground": "#9da095", "--surface-1": "#151610", "--surface-2": "#1d1f18" } as React.CSSProperties}
      className={cn("@container flex min-h-[520px] flex-col overflow-hidden rounded-xl bg-[#0d0e0b] text-[#f5f6f0] [color-scheme:dark]", className)}
    >
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-white/[0.08] px-4 py-2.5">
        <h3 className="min-w-0 basis-full truncate text-[14px] font-semibold tracking-[-0.01em] @lg:flex-1 @lg:basis-auto">{title}</h3>
        <span className="flex items-center gap-1.5 font-mono text-[11px] text-[#9da095]">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-[#e0692b] motion-safe:animate-pulse" />
          {t.live} · <span className="tabular-nums">{formatElapsed(now - startedAt)}</span>
        </span>
        <span className="font-mono text-[11px] text-[#9da095]">{t.people(people.length)}</span>
        <Dialog.Root open={report} onOpenChange={setReport}>
          <Dialog.Trigger className="h-8 rounded-md bg-white/[0.08] px-3 text-[12px] font-medium hover:bg-white/[0.14] focus-visible:ring-2 focus-visible:ring-[#f5f6f0]/80 focus-visible:outline-none">
            {t.report}
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/55 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
            <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[min(720px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-xl bg-[var(--surface-1,var(--card))] p-5 text-foreground shadow-[0_30px_60px_-24px_rgb(0_0_0/0.6),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)] transition-[opacity,transform] duration-150 data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Dialog.Title className="text-[17px] font-semibold tracking-[-0.02em]">{t.report}</Dialog.Title>
                  <Dialog.Description className="mt-1 text-[12.5px] text-muted-foreground">{t.reportText(startLabel, formatElapsed(end - startedAt))}</Dialog.Description>
                </div>
                <Dialog.Close
                  className={cn(
                    "h-8 shrink-0 rounded-md px-3 text-[12.5px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_16%,transparent)] hover:bg-[var(--surface-2,var(--muted))]",
                    FOCUS,
                  )}
                >
                  {t.close}
                </Dialog.Close>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-[12.5px]">
                  <thead className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">
                    <tr className="border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)]">
                      {[t.col.name, t.col.join, t.col.leave, t.col.time, t.col.share, t.col.joins, t.col.quality].map((h) => (
                        <th key={h} scope="col" className="py-2 pr-3 font-normal">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {people.map((p) => {
                      const s = p.sessions?.length ? p.sessions : [{ join: startedAt, leave: end }];
                      const a = attendance(s, { start: startedAt, end });
                      const q = p.quality ?? 3;
                      return (
                        <tr key={p.id} className="border-b border-[color-mix(in_srgb,var(--foreground)_7%,transparent)]">
                          <th scope="row" className="py-2 pr-3 font-medium">
                            <span className="flex items-center gap-2">
                              <Initials name={p.name} size={22} />
                              <span className="truncate">{p.name}</span>
                            </span>
                          </th>
                          <td className="py-2 pr-3 font-mono tabular-nums">{new Date(Math.min(...s.map((x) => x.join))).toLocaleTimeString(tag, { hour: "2-digit", minute: "2-digit" })}</td>
                          <td className="py-2 pr-3 font-mono tabular-nums">{new Date(Math.max(...s.map((x) => x.leave))).toLocaleTimeString(tag, { hour: "2-digit", minute: "2-digit" })}</td>
                          <td className="py-2 pr-3 font-mono tabular-nums">{formatElapsed(a.ms)}</td>
                          <td className="py-2 pr-3">
                            <span className="flex items-center gap-2">
                              <span aria-hidden="true" className="h-1.5 w-16 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]">
                                <span className={cn("block h-full", a.share < 0.8 ? "bg-destructive" : "bg-primary")} style={{ width: `${a.share * 100}%` }} />
                              </span>
                              <span className="font-mono tabular-nums">{Math.round(a.share * 100)} %</span>
                            </span>
                          </td>
                          <td className="py-2 pr-3 font-mono tabular-nums">{a.joins}</td>
                          <td className="py-2">
                            <span className="flex items-end gap-[2px]" role="img" aria-label={t.q[q]}>
                              {[1, 2, 3].map((b) => (
                                <span
                                  key={b}
                                  aria-hidden="true"
                                  className={cn("w-[3px] rounded-[1px]", b <= q ? "bg-foreground" : "bg-[color-mix(in_srgb,var(--foreground)_16%,transparent)]")}
                                  style={{ height: 4 + b * 3 }}
                                />
                              ))}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      </header>

      <div className={cn("grid min-h-0 flex-1 gap-2 p-2", panel ? "@2xl:grid-cols-[minmax(0,1fr)_260px]" : "@2xl:grid-cols-[minmax(0,1fr)_170px]")}>
        <section aria-label={screen ? t.presenting(screen.by) : stagePerson?.name} className="relative min-h-[240px] overflow-hidden rounded-lg bg-[#151610]">
          {screen ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={screen.image} alt={screen.alt} className="absolute inset-0 size-full object-contain" />
              <span className="absolute top-2 left-2 rounded-md bg-[#0d0e0b]/80 px-2 py-1 font-mono text-[10.5px] tracking-[0.06em] uppercase">{t.presenting(screen.by)}</span>
            </>
          ) : stagePerson ? (
            <Tile p={stagePerson} speaking={stagePerson.id === speaker} large t={t} />
          ) : null}
        </section>
        <ul aria-label={t.rail} className={cn("flex gap-2 overflow-x-auto", !panel && "@2xl:grid @2xl:content-start @2xl:overflow-x-visible @2xl:overflow-y-auto")}>
          {people.map((p) => (
            <li key={p.id} className={cn("w-[124px] shrink-0", !panel && "@2xl:w-auto")}>
              <Tile p={p} you={p.id === me} speaking={p.id === speaker} t={t} />
            </li>
          ))}
        </ul>
        {panel ? (
          <aside
            id={`${id}-panel`}
            aria-label={panel === "chat" ? t.chat : t.list}
            className="flex min-h-[260px] flex-col rounded-lg bg-[#151610] @2xl:col-start-2 @2xl:row-span-2 @2xl:row-start-1 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]"
          >
            <p className="border-b border-white/[0.08] px-3 py-2 text-[12.5px] font-semibold">{panel === "chat" ? t.chat : t.list}</p>
            {panel === "chat" ? (
              <>
                <ol className="flex-1 space-y-3 overflow-y-auto p-3">
                  {chat.map((m) => (
                    <li key={m.id} className="text-[12.5px] leading-relaxed">
                      <p className="flex items-baseline gap-2">
                        <span className="font-medium">{m.author}</span>
                        <span className="font-mono text-[10px] text-[#9da095]">{m.at}</span>
                      </p>
                      <p className="text-[#dcded5]">{m.text}</p>
                    </li>
                  ))}
                </ol>
                <form
                  className="flex gap-1.5 border-t border-white/[0.08] p-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!draft.trim()) return;
                    setChat((c) => [...c, { id: String(Date.now()), author: self?.name ?? t.you, text: draft.trim(), at: new Date().toLocaleTimeString(tag, { hour: "2-digit", minute: "2-digit" }) }]);
                    setDraft("");
                  }}
                >
                  <label htmlFor={`${id}-m`} className="sr-only">
                    {t.message}
                  </label>
                  <input
                    id={`${id}-m`}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={t.message}
                    className="h-8 min-w-0 flex-1 rounded-md bg-white/[0.06] px-2.5 text-[12.5px] outline-none placeholder:text-[#9da095] focus-visible:ring-2 focus-visible:ring-[#f5f6f0]/60"
                  />
                  <button
                    type="submit"
                    className="h-8 rounded-md bg-primary px-2.5 text-[12px] font-medium text-primary-foreground focus-visible:ring-2 focus-visible:ring-[#f5f6f0]/80 focus-visible:outline-none"
                  >
                    {t.send}
                  </button>
                </form>
              </>
            ) : (
              <ul className="flex-1 overflow-y-auto p-2">
                {people.map((p) => (
                  <li key={p.id} className="flex items-center gap-2.5 rounded-md px-1.5 py-1.5 text-[12.5px]">
                    <Initials name={p.name} size={26} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{p.name}</span>
                      {p.host || p.role ? <span className="block truncate text-[11px] text-[#9da095]">{p.host ? t.host : p.role}</span> : null}
                    </span>
                    {p.hand ? <span className="font-mono text-[10px] text-primary uppercase">{t.handUp}</span> : null}
                    {p.muted ? <span className="sr-only">{t.muted}</span> : null}
                    <span aria-hidden="true" className={cn("size-1.5 rounded-full", p.muted ? "bg-white/20" : "bg-[#3d9a8b]")} />
                  </li>
                ))}
              </ul>
            )}
          </aside>
        ) : null}
      </div>

      <div role="toolbar" aria-label={t.controls} className="flex flex-wrap items-center justify-center gap-2 border-t border-white/[0.08] px-3 py-3">
        <button type="button" aria-pressed={!self?.muted} aria-label={t.mic} title={t.mic} onClick={() => update((p) => ({ ...p, muted: !p.muted }))} className={control(!self?.muted)}>
          {icon(ICON.mic, self?.muted)}
        </button>
        <button type="button" aria-pressed={cam} aria-label={t.cam} title={t.cam} onClick={() => setCam((c) => !c)} className={control(cam)}>
          {icon(ICON.cam, !cam)}
        </button>
        <button type="button" aria-pressed={!!self?.hand} aria-label={t.hand} title={t.hand} onClick={() => update((p) => ({ ...p, hand: !p.hand }))} className={control(!!self?.hand)}>
          {icon(ICON.hand)}
        </button>
        <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-white/[0.12] @md:block" />
        <button
          type="button"
          aria-pressed={panel === "chat"}
          aria-controls={panel === "chat" ? `${id}-panel` : undefined}
          aria-label={t.chat}
          title={t.chat}
          onClick={() => setPanel((v) => (v === "chat" ? null : "chat"))}
          className={control(panel === "chat")}
        >
          {icon(ICON.chat)}
        </button>
        <button
          type="button"
          aria-pressed={panel === "list"}
          aria-controls={panel === "list" ? `${id}-panel` : undefined}
          aria-label={t.list}
          title={t.list}
          onClick={() => setPanel((v) => (v === "list" ? null : "list"))}
          className={control(panel === "list")}
        >
          {icon(ICON.list)}
        </button>
        <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-white/[0.12] @md:block" />
        <button type="button" onClick={onLeave} className={cn(control(false, true), "w-auto gap-2 px-4 sm:w-auto")}>
          <span className="flex items-center gap-2 text-[13px] font-medium">
            {icon(ICON.leave)}
            {t.leave}
          </span>
        </button>
      </div>
    </div>
  );
}
