// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { Agenda } from "../calendar/agenda";
import { Booking } from "../calendar/booking";
import { type CalendarEvent, dayKey, wallTime } from "../calendar/calendar-core";
import { CalendarMonth } from "../calendar/calendar-month";
import { CalendarWeek } from "../calendar/calendar-week";
import { EventDialog } from "../calendar/event-dialog";
import { MiniCalendar } from "../calendar/mini-calendar";

const Z = "Europe/Paris";
const AXE = { rules: { region: { enabled: false } } };

beforeAll(() => {
  // jsdom lacks these.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.setPointerCapture ??= () => {};
  Element.prototype.releasePointerCapture ??= () => {};
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.scrollIntoView ??= () => {};
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const day = wallTime(2026, 11, 8, 0, Z); // Tuesday 8 December 2026
const events: CalendarEvent[] = [
  { id: "a", title: "Revue produit", start: wallTime(2026, 11, 8, 600, Z), end: wallTime(2026, 11, 8, 690, Z), color: "primary" },
  { id: "b", title: "Séminaire", start: wallTime(2026, 11, 9, 0, Z), end: wallTime(2026, 11, 11, 0, Z), allDay: true },
  { id: "c", title: "Point", start: wallTime(2026, 11, 7, 570, Z), end: wallTime(2026, 11, 7, 585, Z), recurrence: { freq: "daily", count: 5 } },
];

describe("MiniCalendar", () => {
  it("is an ARIA grid with Monday first in French, and has no axe violations", async () => {
    const { container } = render(<MiniCalendar timeZone={Z} defaultValue={day} />);
    const grid = screen.getByRole("grid");
    const headers = within(grid).getAllByRole("columnheader");
    expect(headers[0]).toHaveProperty("abbr", "lundi");
    expect((await axe(container, AXE)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });

  it("starts on Sunday in English", () => {
    render(<MiniCalendar timeZone={Z} locale="en" defaultValue={day} />);
    expect(screen.getAllByRole("columnheader")[0]).toHaveProperty("abbr", "Sunday");
  });

  it("moves with the arrows and picks with Enter (controlled callback)", async () => {
    const onChange = vi.fn();
    render(<MiniCalendar timeZone={Z} defaultValue={day} onChange={onChange} />);
    const selected = screen.getByRole("button", { name: /mardi 8 décembre 2026/ });
    selected.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(dayKey(onChange.mock.calls[0][0], Z)).toBe("2026-12-16");
  });

  it("Page Down goes to the next month", async () => {
    render(<MiniCalendar timeZone={Z} defaultValue={day} />);
    screen.getByRole("button", { name: /mardi 8 décembre 2026/ }).focus();
    await userEvent.keyboard("{PageDown}");
    expect(document.activeElement?.getAttribute("aria-label")).toMatch(/8 janvier 2027/);
    expect(screen.getByRole("grid", { name: "Janvier 2027" })).toBeTruthy();
  });

  it("picks a range in two clicks", async () => {
    const onChange = vi.fn();
    render(<MiniCalendar timeZone={Z} mode="range" defaultMonth={day} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: /jeudi 10 décembre/ }));
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: /lundi 7 décembre/ }));
    const range = onChange.mock.calls[0][0];
    expect([dayKey(range.from, Z), dayKey(range.to, Z)]).toEqual(["2026-12-07", "2026-12-10"]);
  });
});

describe("CalendarWeek", () => {
  it("renders the week, its events, the all-day band, and has no axe violations", async () => {
    const { container } = render(<CalendarWeek timeZone={Z} defaultDate={day} defaultEvents={events} />);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("7 – 13 déc. 2026");
    expect(screen.getByRole("button", { name: /Revue produit, mar\. 8 déc\., 10:00 – 11:30/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Séminaire/ })).toBeTruthy();
    // The daily series shows on each day it falls in the week.
    expect(screen.getAllByRole("button", { name: /^Point,/ })).toHaveLength(5);
    expect((await axe(container, AXE)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });

  it("moves a focused event with the keyboard, and calls onEventsChange (uncontrolled)", async () => {
    const onEventsChange = vi.fn();
    render(<CalendarWeek timeZone={Z} defaultDate={day} defaultEvents={events} onEventsChange={onEventsChange} />);
    const ev = screen.getByRole("button", { name: /Revue produit/ });
    ev.focus();
    await userEvent.keyboard("{ArrowDown}");
    const moved = onEventsChange.mock.calls.at(-1)![0].find((e: CalendarEvent) => e.id === "a");
    expect(moved.start.toISOString()).toBe(wallTime(2026, 11, 8, 615, Z).toISOString());
    await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}");
    const resized = onEventsChange.mock.calls.at(-1)![0].find((e: CalendarEvent) => e.id === "a");
    expect((resized.end.getTime() - resized.start.getTime()) / 60_000).toBe(105);
    await userEvent.keyboard("{ArrowRight}");
    const nextDay = onEventsChange.mock.calls.at(-1)![0].find((e: CalendarEvent) => e.id === "a");
    expect(dayKey(nextDay.start, Z)).toBe("2026-12-09");
  });

  it("creates an event from the slot grid with Enter", async () => {
    const onEventCreate = vi.fn();
    render(<CalendarWeek timeZone={Z} defaultDate={day} onEventCreate={onEventCreate} />);
    const grid = screen.getByRole("grid");
    const cell = within(grid).getAllByRole("gridcell").find((c) => c.tabIndex === 0)!;
    cell.focus();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onEventCreate).toHaveBeenCalledTimes(1);
    const draft = onEventCreate.mock.calls[0][0];
    expect((draft.end.getTime() - draft.start.getTime()) / 60_000).toBe(60);
  });

  it("controlled date: Next asks the parent, and the view follows only the prop", async () => {
    const onDateChange = vi.fn();
    render(<CalendarWeek timeZone={Z} date={day} onDateChange={onDateChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Suivant" }));
    expect(dayKey(onDateChange.mock.calls[0][0], Z)).toBe("2026-12-15");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("7 – 13 déc. 2026");
  });

  it("drags on empty time to create a range", () => {
    const onEventCreate = vi.fn();
    render(<CalendarWeek timeZone={Z} defaultDate={day} onEventCreate={onEventCreate} hourHeight={48} />);
    const columns = screen.getByRole("grid").parentElement!;
    columns.getBoundingClientRect = () => ({ left: 0, top: 0, width: 700, height: 1152, right: 700, bottom: 1152, x: 0, y: 0, toJSON() {} });
    // Tuesday (column 1), 09:00 → 10:30.
    fireEvent.pointerDown(columns, { pointerId: 1, button: 0, clientX: 150, clientY: 9 * 48 });
    fireEvent.pointerMove(columns, { pointerId: 1, clientX: 150, clientY: 10.5 * 48 });
    fireEvent.pointerUp(columns, { pointerId: 1, clientX: 150, clientY: 10.5 * 48 });
    const draft = onEventCreate.mock.calls[0][0];
    expect(dayKey(draft.start, Z)).toBe("2026-12-08");
    expect(new Intl.DateTimeFormat("fr", { timeZone: Z, hour: "2-digit", minute: "2-digit" }).format(draft.start)).toBe("09:00");
    expect(new Intl.DateTimeFormat("fr", { timeZone: Z, hour: "2-digit", minute: "2-digit" }).format(draft.end)).toBe("10:30");
  });
});

describe("CalendarMonth", () => {
  it("is a grid of days with events, and has no axe violations", async () => {
    const { container } = render(<CalendarMonth timeZone={Z} defaultDate={day} defaultEvents={events} />);
    expect(screen.getByRole("grid", { name: "Décembre 2026" })).toBeTruthy();
    expect(screen.getByRole("gridcell", { name: /mardi 8 décembre 2026, 2 événements/ })).toBeTruthy();
    expect((await axe(container, AXE)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });

  it("arrow keys move between days and Enter opens the day", async () => {
    const onDayClick = vi.fn();
    render(<CalendarMonth timeZone={Z} defaultDate={day} onDayClick={onDayClick} />);
    screen.getByRole("gridcell", { name: /mardi 8 décembre/ }).focus();
    await userEvent.keyboard("{ArrowDown}{ArrowLeft}{Enter}");
    expect(dayKey(onDayClick.mock.calls[0][0], Z)).toBe("2026-12-14");
  });
});

describe("Agenda", () => {
  it("groups events by day and shows an empty state", async () => {
    const { container, unmount } = render(<Agenda timeZone={Z} defaultDate={day} days={7} defaultEvents={events} />);
    expect(screen.getByRole("button", { name: /Revue produit/ })).toBeTruthy();
    expect((await axe(container, AXE)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    unmount();
    render(<Agenda timeZone={Z} defaultDate={wallTime(2030, 0, 1, 0, Z)} days={7} defaultEvents={[]} />);
    expect(screen.getByText("Aucun événement")).toBeTruthy();
  });
});

describe("EventDialog", () => {
  it("creates an event with a repeat and a guest", async () => {
    const onSave = vi.fn();
    render(<EventDialog timeZone={Z} defaultOpen draft={{ start: wallTime(2026, 11, 8, 540, Z), end: wallTime(2026, 11, 8, 600, Z) }} onSave={onSave} />);
    await userEvent.type(screen.getByRole("textbox", { name: "Titre" }), "Atelier");
    await userEvent.type(screen.getByRole("textbox", { name: /Ajouter des invités/ }), "kossi@exemple.bj{Enter}");
    expect(screen.getByRole("button", { name: "Retirer kossi@exemple.bj" })).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    const saved = onSave.mock.calls[0][0] as CalendarEvent;
    expect(saved.title).toBe("Atelier");
    expect(saved.guests).toEqual(["kossi@exemple.bj"]);
    expect(saved.start.toISOString()).toBe(wallTime(2026, 11, 8, 540, Z).toISOString());
  });

  it("asks which occurrences to delete for a repeat", async () => {
    const onDelete = vi.fn();
    render(<EventDialog timeZone={Z} defaultOpen event={events[2]} onDelete={onDelete} />);
    await userEvent.click(screen.getByRole("button", { name: "Supprimer" }));
    await userEvent.click(screen.getByRole("button", { name: "Cette occurrence" }));
    expect(onDelete.mock.calls[0][1]).toBe("occurrence");
  });

  it("has no axe violations open", async () => {
    render(<EventDialog timeZone={Z} defaultOpen event={events[0]} onDelete={() => {}} />);
    expect((await axe(document.body, AXE)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});

describe("Booking", () => {
  it("lists open slots in the visitor's zone, books, and confirms", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-07T08:00:00Z"));
    const onBook = vi.fn();
    const { container } = render(
      <Booking
        host={{ name: "Afi Mensah" }}
        title="Premier échange"
        durations={[30, 60]}
        hostTimeZone="Africa/Porto-Novo"
        timeZone="America/New_York"
        hours={{ 2: [[9 * 60, 11 * 60]] }}
        minNoticeMinutes={0}
        onBook={onBook}
      />,
    );
    // 09:00 in Porto-Novo is 03:00 in New York; Tuesday 8 December is the first open day.
    const slots = screen.getByRole("list", { name: "Créneaux disponibles" });
    expect(within(slots).getAllByRole("button").map((b) => b.textContent)).toEqual(["03:00", "03:30", "04:00", "04:30"]);
    expect((await axe(container, AXE)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    await act(async () => fireEvent.click(within(slots).getAllByRole("button")[1]));
    fireEvent.change(screen.getByLabelText("Nom complet"), { target: { value: "Kossi A." } });
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "kossi@exemple.bj" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Confirmer la réservation" })));
    expect(onBook).toHaveBeenCalledTimes(1);
    expect(onBook.mock.calls[0][0].start.toISOString()).toBe("2026-12-08T08:30:00.000Z");
    expect(screen.getByRole("heading", { name: "C'est réservé" })).toBeTruthy();
  });

  it("refuses an invalid email", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-07T08:00:00Z"));
    const onBook = vi.fn();
    render(<Booking host={{ name: "A" }} title="T" hostTimeZone="UTC" timeZone="UTC" hours={{ 2: [[540, 600]] }} minNoticeMinutes={0} onBook={onBook} />);
    await act(async () => fireEvent.click(within(screen.getByRole("list", { name: "Créneaux disponibles" })).getAllByRole("button")[0]));
    fireEvent.change(screen.getByLabelText("Nom complet"), { target: { value: "Kossi" } });
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "pas-un-mail" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Confirmer la réservation" })));
    expect(onBook).not.toHaveBeenCalled();
    expect(screen.getByText("Indique une adresse e-mail valide.")).toBeTruthy();
  });
});
