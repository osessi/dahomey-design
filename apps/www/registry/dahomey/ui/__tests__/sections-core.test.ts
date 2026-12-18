import { describe, expect, it } from "vitest";
import { allOf, hasConsent, noneOf, readConsent, serializeConsent, SIX_MONTHS } from "../sections/consent-core";
import { checkContact } from "../sections/contact-dialog";
import { clock, hostOf } from "../sections/hero-prompt";
import { depthOf, splitRings } from "../sections/integrations-wheel";
import { growthLayout } from "../sections/journey-figures";
import { compare, estimate, positionFromSize, roundSize, sizeFromPosition, STEPS } from "../sections/pricing-estimate";
import { project, ramp, type Channel, type RevenueInput } from "../sections/revenue-model";
import { checkUrl, dayList, history, overall, uptime } from "../sections/status-core";

describe("pricing estimate", () => {
  const config = { unit: { singular: "agent", plural: "agents" }, capacityPerMonth: 600, monthly: 290, annual: 2900, currency: "EUR" };

  it("sizes the team from market × share ÷ horizon ÷ capacity, at least one unit", () => {
    const r = estimate(config, 20_000, 25, 3);
    expect(r.perMonth).toBe(1667);
    expect(r.units).toBe(3);
    expect(r.monthlyCost).toBe(870);
    expect(r.yearlyCost).toBe(10_440);
    expect(r.annualCost).toBe(8700);
    expect(r.annualSaving).toBe(1740);
    expect(estimate(config, 10, 1, 12).units).toBe(1);
  });

  it("shows no yearly plan when it saves nothing", () => {
    expect(estimate({ ...config, annual: 3480 }, 20_000, 25, 3).annualCost).toBeNull();
    expect(estimate({ ...config, annual: undefined }, 20_000, 25, 3).annualSaving).toBeNull();
  });

  it("maps the logarithmic slider both ways, on round figures", () => {
    expect(sizeFromPosition(0, 500, 200_000)).toBe(500);
    expect(sizeFromPosition(STEPS, 500, 200_000)).toBe(200_000);
    expect(positionFromSize(500, 500, 200_000)).toBe(0);
    expect(positionFromSize(200_000, 500, 200_000)).toBe(STEPS);
    expect(roundSize(12_345)).toBe(12_000);
    expect(roundSize(123_456)).toBe(123_000);
    const mid = sizeFromPosition(STEPS / 2, 500, 200_000);
    expect(mid).toBe(10_000);
  });

  it("compares with people, never overstating the saving", () => {
    expect(compare(1667, 870, 400, 8000)).toEqual({ people: 5, cost: 40_000, saving: 39_130, percent: 97 });
    expect(compare(100, 10_000, 400, 8000).percent).toBe(0);
  });
});

describe("cookie consent", () => {
  const options = { name: "dh_consent", version: 2, maxAge: SIX_MONTHS, categories: ["analytics", "marketing"] };
  const now = new Date("2026-12-09T10:00:00Z");
  const cookie = (choice: Record<string, boolean>, at = now, version = 2) => `theme=dark; dh_consent=${serializeConsent(choice, { ...options, version }, at)}`;

  it("reads back what it wrote, only for known categories", () => {
    const record = readConsent(cookie({ analytics: true, marketing: false, other: true }), options, now);
    expect(record?.choice).toEqual({ analytics: true, marketing: false });
    expect(hasConsent("analytics", cookie(allOf(options.categories)), options, now)).toBe(true);
    expect(hasConsent("marketing", cookie(noneOf(options.categories)), options, now)).toBe(false);
  });

  it("forgets a choice from another version, too old, from the future or malformed", () => {
    expect(readConsent(cookie(allOf(options.categories), now, 1), options, now)).toBeNull();
    expect(readConsent(cookie(allOf(options.categories), new Date("2026-05-01T00:00:00Z")), options, now)).toBeNull();
    expect(readConsent(cookie(allOf(options.categories), new Date("2027-01-01T00:00:00Z")), options, now)).toBeNull();
    expect(readConsent("dh_consent=%7Bnope", options, now)).toBeNull();
    expect(readConsent("", options, now)).toBeNull();
    expect(hasConsent("analytics", "", options, now)).toBe(false);
  });
});

describe("status", () => {
  it("lists days oldest first and greys those before monitoring", () => {
    expect(dayList("2026-12-09", 3)).toEqual(["2026-12-07", "2026-12-08", "2026-12-09"]);
    const days = history("api", "operational", "2026-12-09", 5, "2026-12-07", [{ title: "Lenteur", components: ["api"], impact: "degraded", started: "2026-12-08T09:00:00Z", resolved: "2026-12-08T10:00:00Z" }]);
    expect(days.map((d) => d.state)).toEqual([null, null, "operational", "degraded", "operational"]);
  });

  it("puts today's live check on today's bar, unknown stays grey", () => {
    expect(history("api", "outage", "2026-12-09", 1, "2026-12-01", []).at(-1)?.state).toBe("outage");
    expect(history("api", "unknown", "2026-12-09", 1, "2026-12-01", []).at(-1)?.state).toBeNull();
  });

  it("gives the worst state and the uptime of monitored days", () => {
    expect(overall(["operational", "degraded"])).toBe("degraded");
    expect(overall(["operational", "outage", "degraded"])).toBe("outage");
    expect(overall([])).toBe("operational");
    expect(uptime([{ date: "a", state: "operational" }, { date: "b", state: null }])).toBe("100 %");
    expect(uptime([{ date: "a", state: null }])).toBeNull();
    expect(uptime(Array.from({ length: 4 }, (_, i) => ({ date: `${i}`, state: i === 0 ? ("outage" as const) : ("operational" as const) })))).toBe("75 %");
  });

  it("checks an address: slow is degraded, an error status or a failure is an outage", async () => {
    const ok = (async () => new Response("ok")) as typeof fetch;
    expect((await checkUrl("/", { fetcher: ok })).state).toBe("operational");
    expect((await checkUrl("/", { fetcher: ok, slowMs: -1 })).state).toBe("degraded");
    expect((await checkUrl("/", { fetcher: (async () => new Response("", { status: 503 })) as typeof fetch })).state).toBe("outage");
    expect(await checkUrl("/", { fetcher: (async () => Promise.reject(new Error("offline"))) as typeof fetch })).toEqual({ state: "outage", ms: null });
  });
});

describe("revenue model", () => {
  const channels: Channel[] = [{ id: "search", label: "Annonces", costPerVisitor: 2, visitorToLead: 10, rampMonths: 1 }];
  const base: RevenueInput = { network: 300, price: 50, adoption: 20, churn: 0, acquisition: false, channels: [{ id: "search", budget: 1000 }], leadToClient: 10, levers: [] };

  it("eases a ramp from 0 to 1", () => {
    expect(ramp(0, 12)).toBe(0);
    expect(ramp(6, 12)).toBe(0.5);
    expect(ramp(12, 12)).toBe(1);
    expect(ramp(20, 12)).toBe(1);
  });

  it("converts the whole adopting network by month 12, free", () => {
    const r = project(base, channels);
    expect(r.months).toHaveLength(12);
    expect(r.finalSubscribers).toBe(60);
    expect(r.finalRevenue).toBe(3000);
    expect(r.totalCost).toBe(0);
    expect(r.breakEven).toBe(1);
  });

  it("adds paid acquisition: 500 visitors, 50 leads, 5 subscribers a month at full yield", () => {
    const r = project({ ...base, network: 0, acquisition: true }, channels);
    expect(r.funnel).toEqual({ visitors: 500, leads: 50, clients: 5 });
    expect(r.perChannel[0]?.costPerClient).toBe(200);
    expect(r.months[0].cost).toBe(1000);
    expect(r.finalSubscribers).toBeGreaterThan(50);
    // No churn: subscribers pile up, the cumulated profit turns positive in month 8.
    expect(r.breakEven).toBe(8);
  });

  it("applies levers multiplicatively and counts churn", () => {
    const levers = [{ id: "trial", label: "Essai", detail: "", effects: { leadToClient: 2, price: 0.9 } }];
    const r = project({ ...base, levers: ["trial"], churn: 5 }, channels, levers);
    expect(r.effective.price).toBe(45);
    expect(r.effective.leadToClient).toBe(20);
    expect(r.finalSubscribers).toBe(57);
    expect(r.clientValue).toBe(900);
  });
});

describe("small helpers", () => {
  it("hero prompt: hosts and clock", () => {
    expect(hostOf("https://www.acme.fr/contact")).toBe("acme.fr");
    expect(hostOf("acme.com")).toBe("acme.com");
    expect(hostOf("acme")).toBeNull();
    expect(hostOf("  ")).toBeNull();
    expect(clock(75)).toBe("1:15");
  });

  it("contact: checks in French, phone optional", () => {
    const ok = { firstName: "Awa", lastName: "Hounkpè", email: "awa@exemple.bj", phone: "", company: "Atelier", reason: "Presse", message: "Bonjour, une question sur vos tarifs." };
    expect(checkContact(ok)).toEqual({});
    const bad = checkContact({ ...ok, email: "awa@", phone: "12", reason: "", message: "court" });
    expect(Object.keys(bad).sort()).toEqual(["email", "message", "phone", "reason"]);
    expect(bad.email).toMatch(/adresse valide/);
  });

  it("wheel: depth runs far to near, rings split with the outer one larger", () => {
    expect(depthOf(-Math.PI / 2)).toBe(0);
    expect(depthOf(Math.PI / 2)).toBe(1);
    const [outer, inner] = splitRings([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(outer).toHaveLength(6);
    expect(inner).toHaveLength(4);
  });

  it("journey: every node of a stage ties to a node of the stage before, or the centre", () => {
    const nodes = growthLayout([{ label: "A", nodes: [{ label: "a" }, { label: "b" }] }, { label: "B", nodes: [{ label: "c" }, { label: "d", kept: false }, { label: "e" }] }]);
    expect(nodes).toHaveLength(5);
    expect(nodes.filter((n) => n.stage === 0).every((n) => n.parent.x === 300 && n.parent.y === 130)).toBe(true);
    const first = nodes.filter((n) => n.stage === 0);
    for (const n of nodes.filter((x) => x.stage === 1)) expect(first.some((f) => f.x === n.parent.x && f.y === n.parent.y)).toBe(true);
  });
});
