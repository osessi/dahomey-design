import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const joinWaitlist = vi.fn();
const confirmWaitlist = vi.fn();
vi.mock("@/lib/waitlist", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/waitlist")>()),
  joinWaitlist: (...args: unknown[]) => joinWaitlist(...args),
  confirmWaitlist: (...args: unknown[]) => confirmWaitlist(...args),
}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "6.6.6.6", "x-vercel-forwarded-for": "1.2.3.4" }),
}));

const { confirmWaitlistAction, joinWaitlistAction } = await import("./actions");

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [k, v] of Object.entries(fields)) data.set(k, v);
  return data;
}

describe("joinWaitlistAction", () => {
  beforeEach(() => {
    joinWaitlist.mockReset();
    vi.stubEnv("TRUSTED_PROXY", "vercel");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("passes no IP when no source is trusted", async () => {
    vi.stubEnv("TRUSTED_PROXY", "none");
    joinWaitlist.mockResolvedValue({ ok: true });
    await joinWaitlistAction({ status: "idle" }, form({ email: "ami@exemple.com" }));
    expect(joinWaitlist).toHaveBeenCalledWith("ami@exemple.com", { ip: null, honeypot: "", stamp: "" });
  });

  it("passes the e-mail, trusted IP, honeypot and stamp on", async () => {
    joinWaitlist.mockResolvedValue({ ok: true });
    const state = await joinWaitlistAction({ status: "idle" }, form({ email: "ami@exemple.com", website: "", stamp: "st" }));
    expect(state).toEqual({ status: "ok" });
    expect(joinWaitlist).toHaveBeenCalledWith("ami@exemple.com", { ip: "1.2.3.4", honeypot: "", stamp: "st" });
  });

  it.each(["invalid", "unavailable", "rate_limited"] as const)("reports %s", async (reason) => {
    joinWaitlist.mockResolvedValue({ ok: false, reason });
    expect(await joinWaitlistAction({ status: "idle" }, form({ email: "x" }))).toEqual({ status: reason });
  });

  it("treats missing fields as empty", async () => {
    joinWaitlist.mockResolvedValue({ ok: false, reason: "invalid" });
    await joinWaitlistAction({ status: "idle" }, form({}));
    expect(joinWaitlist).toHaveBeenCalledWith("", { ip: "1.2.3.4", honeypot: "", stamp: "" });
  });
});

describe("confirmWaitlistAction", () => {
  beforeEach(() => confirmWaitlist.mockReset());

  it("confirms with the posted token", async () => {
    confirmWaitlist.mockResolvedValue({ ok: true });
    expect(await confirmWaitlistAction({ status: "idle" }, form({ token: "tok" }))).toEqual({ status: "ok" });
    expect(confirmWaitlist).toHaveBeenCalledWith("tok");
  });

  it.each(["invalid", "expired", "used", "unavailable"] as const)("reports %s", async (reason) => {
    confirmWaitlist.mockResolvedValue({ ok: false, reason });
    expect(await confirmWaitlistAction({ status: "idle" }, form({ token: "tok" }))).toEqual({ status: reason });
  });
});
