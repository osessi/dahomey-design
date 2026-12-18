"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, Initials, Rosette } from "@/components/dahomey/refined/refined-ui";
import { assignGuest, unassigned, type Room, type Rooming } from "@/components/dahomey/refined/screens-core";

export type Guest = { id: string; name: string; /** A group or delegation: « Délégation de Lomé ». */ group?: string; /** A short note: « RDC demandé ». */ note?: string };

const TEXT = {
  fr: {
    waiting: "À loger",
    rooms: "Chambres",
    placed: (a: number, b: number) => `${a} sur ${b} logés`,
    free: (n: number) => (n === 0 ? "complet" : n === 1 ? "1 lit libre" : `${n} lits libres`),
    place: "Placer ici",
    pick: "Choisis une personne, puis sa chambre.",
    chosen: (n: string) => `${n} : choisis une chambre`,
    remove: (n: string) => `Retirer ${n} de la chambre`,
    full: "Chambre complète",
    moved: (n: string, r: string) => `${n} placé dans ${r}`,
    out: (n: string) => `${n} remis à loger`,
    all: "Tout le monde est logé",
    beds: (n: number) => (n === 1 ? "simple" : n === 2 ? "double" : `${n} lits`),
  },
  en: {
    waiting: "To house",
    rooms: "Rooms",
    placed: (a: number, b: number) => `${a} of ${b} housed`,
    free: (n: number) => (n === 0 ? "full" : n === 1 ? "1 bed free" : `${n} beds free`),
    place: "Place here",
    pick: "Choose a person, then their room.",
    chosen: (n: string) => `${n}: choose a room`,
    remove: (n: string) => `Take ${n} out of the room`,
    full: "Room full",
    moved: (n: string, r: string) => `${n} placed in ${r}`,
    out: (n: string) => `${n} back to house`,
    all: "Everyone is housed",
    beds: (n: number) => (n === 1 ? "single" : n === 2 ? "double" : `${n} beds`),
  },
};

/**
 * The rooming list of a trip or an event: the people still to house on one side, the rooms with
 * one slot per bed on the other. Pick a person (a toggle button), then « Place here » on a room;
 * or drag a name onto a room with a pointer. A full room refuses; a cross takes someone out.
 * Every move is announced, and the count of people housed follows. Controlled or not.
 */
export function RoomingBoard({
  guests,
  rooms,
  value,
  defaultValue = {},
  onValueChange,
  locale = "fr",
  className,
}: {
  guests: Guest[];
  rooms: (Room & { /** Floor, building or hotel. */ where?: string })[];
  value?: Rooming;
  defaultValue?: Rooming;
  onValueChange?: (rooming: Rooming) => void;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const [inner, setInner] = React.useState<Rooming>(defaultValue);
  const rooming = value ?? inner;
  const uid = React.useId();
  const [chosen, setChosen] = React.useState<string | null>(null);
  const [news, setNews] = React.useState("");
  const [over, setOver] = React.useState<string | null>(null);
  const byId = React.useMemo(() => new Map(guests.map((g) => [g.id, g])), [guests]);
  const waiting = unassigned(
    rooming,
    guests.map((g) => g.id),
  );
  const placed = guests.length - waiting.length;

  const commit = (guest: string, roomId: string | null) => {
    const next = assignGuest(rooming, rooms, guest, roomId);
    if (next === rooming) return false;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
    const name = byId.get(guest)?.name ?? guest;
    setNews(roomId ? t.moved(name, rooms.find((r) => r.id === roomId)?.name ?? roomId) : t.out(name));
    setChosen(null);
    return true;
  };

  return (
    <div className={cn("@container w-full", className)}>
      <div className="grid gap-4 @[640px]:grid-cols-[240px_minmax(0,1fr)]">
        <section aria-labelledby={`${uid}-w`} className="rounded-xl bg-[var(--surface-1,var(--card))] p-3">
          <div className="flex items-baseline justify-between gap-2 px-1">
            <h3 id={`${uid}-w`} className="text-[13.5px] font-semibold">
              {t.waiting}
            </h3>
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{t.placed(placed, guests.length)}</span>
          </div>
          <div aria-hidden="true" className="mx-1 mt-2 flex gap-[2px]">
            {guests.map((g, i) => (
              <span
                key={g.id}
                className="h-1 flex-1 rounded-[1px]"
                style={{ backgroundColor: i < placed ? "var(--primary)" : "color-mix(in srgb, var(--foreground) 10%, transparent)" }}
              />
            ))}
          </div>
          {waiting.length ? (
            <>
              <p className="mt-3 px-1 text-[12px] text-muted-foreground">{chosen ? t.chosen(byId.get(chosen)?.name ?? "") : t.pick}</p>
              <ul className="mt-2 grid gap-1">
                {waiting.map((id) => {
                  const g = byId.get(id)!;
                  const on = chosen === id;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        aria-pressed={on}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", id);
                          e.dataTransfer.effectAllowed = "move";
                          setChosen(id);
                        }}
                        onClick={() => setChosen(on ? null : id)}
                        className={cn(
                          "flex w-full cursor-grab items-center gap-2.5 rounded-lg px-2 py-1.5 text-left active:cursor-grabbing",
                          FOCUS,
                          on ? "bg-primary text-primary-foreground" : "hover:bg-[var(--surface-2,var(--muted))]",
                        )}
                      >
                        <Initials
                          name={g.name}
                          size={26}
                          className={on ? "!bg-[color-mix(in_srgb,var(--primary-foreground)_22%,transparent)] !text-primary-foreground" : undefined}
                        />
                        <span className="min-w-0 flex-1 leading-tight">
                          <span className="block truncate text-[13px] font-medium">{g.name}</span>
                          {g.group || g.note ? (
                            <span className={cn("block truncate text-[11px]", on ? "text-primary-foreground/80" : "text-muted-foreground")}>
                              {[g.group, g.note].filter(Boolean).join(" · ")}
                            </span>
                          ) : null}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <p className="mt-4 flex items-center gap-2 px-1 text-[13px] font-medium">
              <Rosette size={16} />
              {t.all}
            </p>
          )}
        </section>

        <section aria-labelledby={`${uid}-r`}>
          <h3 id={`${uid}-r`} className="sr-only">
            {t.rooms}
          </h3>
          <ul className="grid gap-2 @[420px]:grid-cols-2 @[900px]:grid-cols-3">
            {rooms.map((r) => {
              const inRoom = rooming[r.id] ?? [];
              const free = r.beds - inRoom.length;
              const canTake = chosen !== null && free > 0 && !inRoom.includes(chosen);
              return (
                <li
                  key={r.id}
                  onDragOver={(e) => {
                    if (free > 0) {
                      e.preventDefault();
                      setOver(r.id);
                    }
                  }}
                  onDragLeave={() => setOver((o) => (o === r.id ? null : o))}
                  onDrop={(e) => {
                    e.preventDefault();
                    setOver(null);
                    const id = e.dataTransfer.getData("text/plain");
                    if (id) commit(id, r.id);
                  }}
                  className={cn(
                    "grid content-start gap-2 rounded-xl bg-[var(--surface-1,var(--card))] p-3 transition-shadow motion-reduce:transition-none",
                    over === r.id && "shadow-[inset_0_0_0_1.5px_var(--primary)]",
                    canTake && "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--primary)_55%,transparent)]",
                  )}
                >
                  <div className="grid gap-0.5">
                    <span className="truncate text-[14px] font-semibold">{r.name}</span>
                    <span className="flex flex-wrap items-baseline gap-x-2 font-mono text-[10.5px] tabular-nums">
                      <span className="tracking-[0.04em] text-muted-foreground uppercase">{t.beds(r.beds)}</span>
                      {r.where ? <span className="text-muted-foreground">· {r.where}</span> : null}
                      <span className={cn("ml-auto", free === 0 ? "text-muted-foreground" : "text-[color-mix(in_oklab,var(--primary),var(--foreground)_30%)]")}>
                        {t.free(free)}
                      </span>
                    </span>
                  </div>
                  <ul className="grid gap-1">
                    {Array.from({ length: r.beds }, (_, i) => {
                      const gid = inRoom[i];
                      const g = gid ? byId.get(gid) : undefined;
                      return (
                        <li
                          key={i}
                          className={cn(
                            "flex h-9 items-center gap-2 rounded-lg px-2",
                            g ? "bg-[var(--surface-2,var(--muted))]" : "border border-dashed border-[color-mix(in_srgb,var(--foreground)_16%,transparent)]",
                          )}
                        >
                          {g ? (
                            <>
                              <Initials name={g.name} size={22} />
                              <span className="min-w-0 flex-1 truncate text-[12.5px]">{g.name}</span>
                              <button
                                type="button"
                                aria-label={t.remove(g.name)}
                                onClick={() => commit(g.id, null)}
                                className={cn("grid size-6 place-items-center rounded-md text-muted-foreground hover:text-foreground", FOCUS)}
                              >
                                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3">
                                  <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                                </svg>
                              </button>
                            </>
                          ) : (
                            <span aria-hidden="true" className="font-mono text-[10.5px] text-muted-foreground">
                              {String(i + 1).padStart(2, "0")}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  {chosen !== null ? (
                    <button
                      type="button"
                      disabled={!canTake}
                      onClick={() => commit(chosen, r.id)}
                      aria-label={canTake ? `${t.place} : ${r.name}` : `${r.name} : ${t.full}`}
                      className={cn(
                        "h-8 rounded-lg text-[12.5px] font-medium",
                        FOCUS,
                        canTake ? "bg-primary text-primary-foreground" : "bg-[var(--surface-2,var(--muted))] text-muted-foreground",
                      )}
                    >
                      {canTake ? t.place : t.full}
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
      <p aria-live="polite" className="sr-only">
        {news}
      </p>
    </div>
  );
}
