/*
 * The status page's arithmetic, apart from the screen: a component's day bars from its incidents,
 * the overall verdict, the uptime line, and a live check of an address from the browser.
 */

export type LiveState = "operational" | "degraded" | "outage" | "unknown";
export type DayState = "operational" | "degraded" | "outage" | null;
export type Day = { date: string; state: DayState };
export type Incident = { title: string; components: string[]; impact: "degraded" | "outage"; started: string; resolved: string | null; body?: string };

const DAY = 86_400_000;

/** `count` days ending on `today` (YYYY-MM-DD), oldest first. */
export function dayList(today: string, count: number): string[] {
  const end = Date.parse(`${today}T00:00:00Z`);
  return Array.from({ length: count }, (_, i) => new Date(end - (count - 1 - i) * DAY).toISOString().slice(0, 10));
}

/**
 * A component's days, oldest first: grey (null) before monitoring began, then the worst incident
 * of each day, and today as checked live.
 */
export function history(id: string, live: LiveState, today: string, count: number, since: string, incidents: Incident[]): Day[] {
  return dayList(today, count).map((date) => {
    if (date < since) return { date, state: null };
    const hits = incidents.filter((i) => i.components.includes(id) && i.started.slice(0, 10) <= date && (i.resolved ?? "9999").slice(0, 10) >= date);
    let state: DayState = hits.some((h) => h.impact === "outage") ? "outage" : hits.length ? "degraded" : "operational";
    if (date === today) state = live === "unknown" ? null : live === "operational" ? state : live;
    return { date, state };
  });
}

/** The worst state among the components that answered. */
export function overall(states: LiveState[]): "operational" | "degraded" | "outage" {
  if (states.includes("outage")) return "outage";
  if (states.includes("degraded")) return "degraded";
  return "operational";
}

/** « 99,95 % » over the monitored days, or null when none was monitored. Whole when perfect. */
export function uptime(days: Day[], locale = "fr-FR"): string | null {
  const seen = days.filter((d) => d.state !== null);
  if (!seen.length) return null;
  const up = seen.filter((d) => d.state === "operational").length;
  const value = (up / seen.length) * 100;
  return `${value.toLocaleString(locale, { maximumFractionDigits: up === seen.length ? 0 : 2 })} %`;
}

export type Check = { state: LiveState; ms: number | null };

/**
 * Checks an address from the browser: operational under `slowMs`, degraded above, outage on an
 * error status or a timeout. Same-origin or CORS-enabled addresses only.
 */
export async function checkUrl(url: string, { slowMs = 1500, timeoutMs = 8000, fetcher = fetch }: { slowMs?: number; timeoutMs?: number; fetcher?: typeof fetch } = {}): Promise<Check> {
  const started = performance.now();
  try {
    const res = await fetcher(url, { method: "GET", cache: "no-store", signal: AbortSignal.timeout(timeoutMs) });
    const ms = Math.round(performance.now() - started);
    if (!res.ok) return { state: "outage", ms };
    return { state: ms > slowMs ? "degraded" : "operational", ms };
  } catch {
    return { state: "outage", ms: null };
  }
}
