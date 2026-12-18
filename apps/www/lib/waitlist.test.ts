import { afterEach, describe, expect, it, vi } from "vitest";
import {
  LIMITS,
  checkConfirmToken,
  checkoutUrl,
  confirmWaitlist,
  isValidEmail,
  isWaitlistOpen,
  joinWaitlist,
} from "./waitlist";
import { createConfirmToken, createFormStamp } from "./waitlist-token";

const T0 = 1_800_000_000_000;
const ENV = {
  RESEND_API_KEY: "re_test",
  RESEND_AUDIENCE_ID: "aud_123",
  RESEND_FROM: "Dahomey <pro@exemple.com>",
  WAITLIST_SECRET: "test-secret-0123456789-abcdefghij-klm",
  UPSTASH_REDIS_REST_URL: "https://redis.exemple.com",
  UPSTASH_REDIS_REST_TOKEN: "up_test",
  SITE_URL: "https://dahomey.exemple.com",
};
const CONTACTS = "https://api.resend.com/audiences/aud_123/contacts";

type Call = { url: string; method: string; body: unknown };

/** In-memory Redis (REST pipeline) and Resend audience behind one fetch. */
function fakeServices(
  options: {
    contacts?: Record<string, boolean>;
    fail?: RegExp;
    /** Network failure (fetch throws), e.g. a timeout. */
    throwOn?: RegExp;
    redisReply?: (cmd: string) => { result?: unknown; error?: unknown } | undefined;
  } = {},
) {
  const counters = new Map<string, number>();
  const store = new Map<string, { value: string; ttl: number }>();
  const contacts = new Map(Object.entries(options.contacts ?? {})); // email -> unsubscribed
  const calls: Call[] = [];
  const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status });

  const fetch = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? "GET";
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ url, method, body });
    if (options.fail?.test(`${method} ${url}`)) return json({ message: "boom" }, 500);
    if (options.throwOn?.test(`${method} ${url}`)) throw new TypeError("fetch failed");

    if (url === `${ENV.UPSTASH_REDIS_REST_URL}/pipeline`) {
      const replies = (body as string[][]).map(([cmd, key, ...args]) => {
        if (options.redisReply?.(cmd)) return options.redisReply(cmd);
        if (cmd === "INCR" || cmd === "DECR") {
          const n = (counters.get(key) ?? 0) + (cmd === "INCR" ? 1 : -1);
          counters.set(key, n);
          return { result: n };
        }
        if (cmd === "EXPIRE") return { result: 1 };
        if (cmd === "SET") {
          if (args.includes("NX") && store.has(key)) return { result: null };
          store.set(key, { value: args[0], ttl: Number(args[args.indexOf("EX") + 1]) });
          return { result: "OK" };
        }
        if (cmd === "DEL") return { result: store.delete(key) ? 1 : 0 };
        if (cmd === "GET") return { result: store.get(key)?.value ?? null };
        return { error: "ERR unknown command" };
      });
      return json(replies);
    }
    if (url === "https://api.resend.com/emails") return json({ id: "mail_1" });
    if (url === CONTACTS && method === "POST") {
      contacts.set(body.email, body.unsubscribed);
      return json({ id: "c_1" }, 201);
    }
    if (url.startsWith(`${CONTACTS}/`)) {
      const email = decodeURIComponent(url.slice(CONTACTS.length + 1));
      if (!contacts.has(email)) return json({ message: "not found" }, 404);
      if (method === "PATCH") contacts.set(email, body.unsubscribed);
      return json({ email, unsubscribed: contacts.get(email) });
    }
    return json({ message: "unexpected" }, 400);
  });

  const mails = () => calls.filter((c) => c.url === "https://api.resend.com/emails");
  return { fetch, calls, contacts, counters, store, mails };
}

const stamp = () => createFormStamp(ENV.WAITLIST_SECRET, T0 - 5_000);
const join = (s: ReturnType<typeof fakeServices>, email = "ami@exemple.com", extra = {}) =>
  joinWaitlist(email, { env: ENV, fetch: s.fetch, now: T0, ip: "1.2.3.4", stamp: stamp(), ...extra });

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("isValidEmail", () => {
  it.each(["ami@exemple.com", "  Sessi.K+pro@mail.bj ", "a@b.co"])("accepts %s", (email) => {
    expect(isValidEmail(email)).toBe(true);
  });

  it.each(["", "   ", "sans-arobase", "a@b", "a@.com", "a b@c.com", "@exemple.com", `${"a".repeat(250)}@b.com`])(
    "rejects %j",
    (email) => {
      expect(isValidEmail(email)).toBe(false);
    },
  );
});

describe("isWaitlistOpen", () => {
  it("is open only when every key is set", () => {
    expect(isWaitlistOpen(ENV)).toBe(true);
  });

  it.each(Object.keys(ENV))("fails closed without %s", (name) => {
    expect(isWaitlistOpen({ ...ENV, [name]: "" })).toBe(false);
    expect(isWaitlistOpen({ ...ENV, [name]: undefined })).toBe(false);
  });

  it("fails closed on malformed URLs", () => {
    expect(isWaitlistOpen({ ...ENV, SITE_URL: "not a url" })).toBe(false);
    expect(isWaitlistOpen({ ...ENV, UPSTASH_REDIS_REST_URL: "javascript:alert(1)" })).toBe(false);
  });
});

describe("joinWaitlist", () => {
  it("creates the contact unsubscribed (pending) and e-mails a confirmation link", async () => {
    const s = fakeServices();
    expect(await join(s, "  Ami@Exemple.com ")).toEqual({ ok: true });

    const create = s.calls.find((c) => c.url === CONTACTS && c.method === "POST");
    expect(create?.body).toEqual({ email: "ami@exemple.com", unsubscribed: true });
    expect(s.contacts.get("ami@exemple.com")).toBe(true);
    // Never written as subscribed at sign-up.
    expect(s.calls.some((c) => (c.body as { unsubscribed?: boolean })?.unsubscribed === false)).toBe(false);

    const [mail] = s.mails();
    const body = mail.body as { from: string; to: string[]; text: string; html: string };
    expect(body.from).toBe(ENV.RESEND_FROM);
    expect(body.to).toEqual(["ami@exemple.com"]);
    const link = body.text.match(/https:\/\/dahomey\.exemple\.com\/pro\/confirm\?token=\S+/)?.[0];
    expect(link).toBeTruthy();
    const token = decodeURIComponent(new URL(link!).searchParams.get("token")!);
    expect(checkConfirmToken(token, { env: ENV, now: T0 })).toEqual({ ok: true });
  });

  it("sends with the configured site URL, never a request host", async () => {
    const s = fakeServices();
    await join(s);
    expect((s.mails()[0].body as { text: string }).text).toContain("https://dahomey.exemple.com/pro/confirm?token=");
  });

  it("rejects an invalid e-mail before touching any service", async () => {
    const s = fakeServices();
    expect(await join(s, "pas-un-email")).toEqual({ ok: false, reason: "invalid" });
    expect(s.fetch).not.toHaveBeenCalled();
  });

  it.each(Object.keys(ENV))("is unavailable without %s", async (name) => {
    const s = fakeServices();
    expect(await join(s, "ami@exemple.com", { env: { ...ENV, [name]: "" } })).toEqual({
      ok: false,
      reason: "unavailable",
    });
    expect(s.fetch).not.toHaveBeenCalled();
  });

  it("reads process.env by default and fails closed", async () => {
    for (const name of Object.keys(ENV)) vi.stubEnv(name, "");
    expect(await joinWaitlist("ami@exemple.com", { stamp: stamp() })).toEqual({ ok: false, reason: "unavailable" });
  });

  it("silently accepts a filled honeypot and stores nothing", async () => {
    const s = fakeServices();
    expect(await join(s, "ami@exemple.com", { honeypot: "https://spam.example" })).toEqual({ ok: true });
    expect(s.fetch).not.toHaveBeenCalled();
  });

  it("refuses a form sent under 2 s after render, or without a valid stamp", async () => {
    const s = fakeServices();
    const fresh = createFormStamp(ENV.WAITLIST_SECRET, T0 - 1_000);
    expect(await join(s, "ami@exemple.com", { stamp: fresh })).toEqual({ ok: false, reason: "rate_limited" });
    expect(await join(s, "ami@exemple.com", { stamp: undefined })).toEqual({ ok: false, reason: "rate_limited" });
    expect(await join(s, "ami@exemple.com", { stamp: createFormStamp("forged", T0 - 5_000) })).toEqual({
      ok: false,
      reason: "rate_limited",
    });
    expect(s.fetch).not.toHaveBeenCalled();
  });

  it("rate limits per IP, with keys that do not hold the IP", async () => {
    const s = fakeServices();
    for (let i = 0; i < LIMITS.ip.max; i++) expect(await join(s, `ami${i}@exemple.com`)).toEqual({ ok: true });
    expect(await join(s, "encore@exemple.com")).toEqual({ ok: false, reason: "rate_limited" });
    expect(s.contacts.has("encore@exemple.com")).toBe(false);
    expect([...s.counters.keys()].join()).not.toContain("1.2.3.4");
    expect([...s.counters.keys()].join()).not.toContain("exemple.com");
    // Another IP still gets through.
    expect(await join(s, "encore@exemple.com", { ip: "5.6.7.8" })).toEqual({ ok: true });
  });

  it("sets the window on each counter", async () => {
    const s = fakeServices();
    await join(s);
    const pipeline = s.calls.find((c) => c.url.endsWith("/pipeline"))!;
    expect(pipeline.body).toEqual([
      ["INCR", expect.stringMatching(/^waitlist:ip:/)],
      ["EXPIRE", expect.stringMatching(/^waitlist:ip:/), String(LIMITS.ip.window), "NX"],
    ]);
  });

  it("stops at the global ceiling", async () => {
    const s = fakeServices();
    s.counters.set("waitlist:global", LIMITS.global.max);
    expect(await join(s)).toEqual({ ok: false, reason: "rate_limited" });
    expect(s.mails()).toHaveLength(0);
  });

  it("sends at most one confirmation e-mail per address per hour, with the same answer", async () => {
    const s = fakeServices();
    expect(await join(s, "ami@exemple.com", { ip: "1.1.1.1" })).toEqual({ ok: true });
    expect(await join(s, "ami@exemple.com", { ip: "2.2.2.2" })).toEqual({ ok: true });
    expect(s.mails()).toHaveLength(1);
  });

  it("answers the same for new, pending and confirmed addresses", async () => {
    const s = fakeServices({ contacts: { "pending@exemple.com": true, "done@exemple.com": false } });
    const answers = await Promise.all([
      join(s, "new@exemple.com", { ip: "1.0.0.1" }),
      join(s, "pending@exemple.com", { ip: "1.0.0.2" }),
      join(s, "done@exemple.com", { ip: "1.0.0.3" }),
    ]);
    expect(answers).toEqual([{ ok: true }, { ok: true }, { ok: true }]);
    // A confirmed contact is never downgraded or re-mailed; a pending one is not re-created.
    expect(s.contacts.get("done@exemple.com")).toBe(false);
    expect(s.calls.filter((c) => c.url === CONTACTS && c.method === "POST").map((c) => (c.body as { email: string }).email)).toEqual([
      "new@exemple.com",
    ]);
    expect(s.mails().map((m) => (m.body as { to: string[] }).to[0]).sort()).toEqual([
      "new@exemple.com",
      "pending@exemple.com",
    ]);
  });

  it("fails closed when Redis or Resend fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    for (const fail of [/pipeline/, /POST .*\/contacts$/, /\/emails/, /GET .*\/contacts\//]) {
      const s = fakeServices({ fail });
      expect(await join(s)).toEqual({ ok: false, reason: "unavailable" });
    }
    const down = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    expect(await joinWaitlist("ami@exemple.com", { env: ENV, fetch: down, now: T0, stamp: stamp() })).toEqual({
      ok: false,
      reason: "unavailable",
    });
  });
});

describe("confirmWaitlist", () => {
  const token = (email = "ami@exemple.com", at = T0) => createConfirmToken(email, ENV.WAITLIST_SECRET, at);
  const confirm = (s: ReturnType<typeof fakeServices>, t = token(), now = T0) =>
    confirmWaitlist(t, { env: ENV, fetch: s.fetch, now });
  const patches = (s: ReturnType<typeof fakeServices>) => s.calls.filter((c) => c.method === "PATCH");

  it("marks the pending contact subscribed and burns the link until it expires", async () => {
    const s = fakeServices({ contacts: { "ami@exemple.com": true } });
    expect(await confirm(s, token(), T0 + 1_000)).toEqual({ ok: true });
    expect(s.contacts.get("ami@exemple.com")).toBe(false);
    expect(patches(s)).toEqual([{ url: `${CONTACTS}/ami%40exemple.com`, method: "PATCH", body: { unsubscribed: false } }]);
    const [[key, marker]] = [...s.store.entries()].filter(([k]) => k.startsWith("waitlist:used:"));
    expect(key).toMatch(/^waitlist:used:[0-9a-f]{32}$/);
    expect(key).not.toContain(token());
    expect(marker.ttl).toBe(48 * 3600 - 1);
  });

  it("rejects a replayed link, so it cannot re-subscribe someone who unsubscribed", async () => {
    const s = fakeServices({ contacts: { "ami@exemple.com": true } });
    const t = token();
    expect(await confirm(s, t)).toEqual({ ok: true });
    s.contacts.set("ami@exemple.com", true); // unsubscribes from an announcement later
    expect(await confirm(s, t, T0 + 3_600_000)).toEqual({ ok: false, reason: "used" });
    expect(s.contacts.get("ami@exemple.com")).toBe(true);
    expect(patches(s)).toHaveLength(1);
  });

  it("leaves an already confirmed contact alone, with the same reply", async () => {
    const s = fakeServices({ contacts: { "ami@exemple.com": false } });
    expect(await confirm(s)).toEqual({ ok: true });
    expect(patches(s)).toHaveLength(0);
  });

  it("refuses expired and tampered tokens without touching any service", async () => {
    const s = fakeServices({ contacts: { "ami@exemple.com": true } });
    expect(await confirm(s, token(), T0 + 49 * 3600_000)).toEqual({ ok: false, reason: "expired" });
    expect(await confirm(s, `${token()}x`)).toEqual({ ok: false, reason: "invalid" });
    expect(await confirm(s, createConfirmToken("ami@exemple.com", "other-secret-0123456789-abcdefghijk", T0))).toEqual({
      ok: false,
      reason: "invalid",
    });
    expect(s.fetch).not.toHaveBeenCalled();
    expect(s.contacts.get("ami@exemple.com")).toBe(true);
  });

  it("frees the link when it fails before the PATCH is sent, so it can be retried", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const s = fakeServices({ contacts: { "ami@exemple.com": true }, fail: /GET .*\/contacts\// });
    expect(await confirm(s)).toEqual({ ok: false, reason: "unavailable" });
    expect(s.store.size).toBe(0);
    expect(patches(s)).toHaveLength(0);
  });

  it("keeps the link used once the PATCH is out, even if it times out", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const s = fakeServices({ contacts: { "ami@exemple.com": true }, throwOn: /PATCH/ });
    const t = token();
    expect(await confirm(s, t)).toEqual({ ok: false, reason: "unavailable" });
    expect([...s.store.keys()].some((k) => k.startsWith("waitlist:used:"))).toBe(true);
    expect(await confirm(s, t)).toEqual({ ok: false, reason: "used" });
    expect(patches(s)).toHaveLength(1);
  });

  it("fails closed when Redis cannot record the link", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const s = fakeServices({ contacts: { "ami@exemple.com": true }, fail: /pipeline/ });
    expect(await confirm(s)).toEqual({ ok: false, reason: "unavailable" });
    expect(patches(s)).toHaveLength(0);
  });

  it("is unavailable when the waitlist is closed", async () => {
    expect(await confirmWaitlist(token(), { env: { ...ENV, WAITLIST_SECRET: "" }, now: T0 })).toEqual({
      ok: false,
      reason: "unavailable",
    });
  });

  it("treats a deleted contact as an invalid link", async () => {
    const s = fakeServices();
    expect(await confirm(s)).toEqual({ ok: false, reason: "invalid" });
    expect(patches(s)).toHaveLength(0);
  });
});

describe("confirmWaitlist, round 3", () => {
  const SECRET = ENV.WAITLIST_SECRET;
  const confirm = (s: ReturnType<typeof fakeServices>, t: string, now = T0) =>
    confirmWaitlist(t, { env: ENV, fetch: s.fetch, now });
  const patches = (s: ReturnType<typeof fakeServices>) => s.calls.filter((c) => c.method === "PATCH");

  /** A token whose encoding contains "-" or "_", so the "+"/"/" spelling differs. */
  function tokenWithUrlChars() {
    for (let i = 0; ; i++) {
      const t = createConfirmToken(`ami${i}@exemple.com`, SECRET, T0);
      if (/[-_]/.test(t)) return { t, email: `ami${i}@exemple.com` };
    }
  }

  it("rejects non-canonical spellings of a valid link, and never subscribes twice", async () => {
    const { t, email } = tokenWithUrlChars();
    const s = fakeServices({ contacts: { [email]: true } });
    expect(await confirm(s, t)).toEqual({ ok: true });
    s.contacts.set(email, true); // unsubscribed afterwards
    const [body, sig] = t.split(".");
    const variants = [
      `${t}=`,
      `${body}=.${sig}`,
      t.replaceAll("-", "+").replaceAll("_", "/"),
      `${body.slice(0, 4)}\n${body.slice(4)}.${sig}`,
      `${body}.${sig.slice(0, 3)}!${sig.slice(3)}`,
      ` ${t}`,
    ];
    for (const v of variants) {
      expect(v).not.toBe(t);
      expect((await confirm(s, v)).ok).toBe(false);
    }
    expect(patches(s)).toHaveLength(1);
    expect(s.contacts.get(email)).toBe(true);
  });

  it("refuses older unused links once the address confirmed; a new sign-up works again", async () => {
    const email = "ami@exemple.com";
    const s = fakeServices({ contacts: { [email]: true } });
    const hour = 3_600_000;
    const a = createConfirmToken(email, SECRET, T0);
    const b = createConfirmToken(email, SECRET, T0 + hour);
    expect(await confirm(s, a, T0 + 2 * hour)).toEqual({ ok: true });
    s.contacts.set(email, true); // unsubscribes
    expect(await confirm(s, b, T0 + 3 * hour)).toEqual({ ok: false, reason: "used" });
    expect(s.contacts.get(email)).toBe(true);

    const c = createConfirmToken(email, SECRET, T0 + 4 * hour);
    expect(await confirm(s, c, T0 + 5 * hour)).toEqual({ ok: true });
    expect(s.contacts.get(email)).toBe(false);
    expect(patches(s)).toHaveLength(2);
  });

  it("keeps the cutoff for 48 h, without the address in clear", async () => {
    const s = fakeServices({ contacts: { "ami@exemple.com": true } });
    await confirm(s, createConfirmToken("ami@exemple.com", SECRET, T0), T0 + 10);
    const [[key, cutoff]] = [...s.store.entries()].filter(([k]) => k.startsWith("waitlist:confirmed:"));
    expect(key).not.toContain("exemple");
    expect(cutoff).toEqual({ value: String(T0 + 10), ttl: 48 * 3600 });
  });
});

describe("ipBucket", () => {
  it("keeps IPv4 and groups IPv6 by /64", async () => {
    const { ipBucket } = await import("./waitlist");
    expect(ipBucket("1.2.3.4")).toBe("1.2.3.4");
    expect(ipBucket("::ffff:1.2.3.4")).toBe("1.2.3.4");
    expect(ipBucket("2001:db8:1:2:aaaa::1")).toBe("2001:db8:1:2::/64");
    expect(ipBucket("2001:DB8:1:2:ffff:ffff:ffff:ffff")).toBe("2001:db8:1:2::/64");
    expect(ipBucket("2001:db8::1")).toBe("2001:db8:0:0::/64");
    expect(ipBucket("::1")).toBe("0:0:0:0::/64");
  });

  it("shares the per-IP limit across one /64", async () => {
    const s = fakeServices();
    for (let i = 0; i < LIMITS.ip.max; i++) {
      expect(await join(s, `ami${i}@exemple.com`, { ip: `2001:db8:1:2::${i + 1}` })).toEqual({ ok: true });
    }
    expect(await join(s, "encore@exemple.com", { ip: "2001:db8:1:2:dead:beef::9" })).toEqual({
      ok: false,
      reason: "rate_limited",
    });
    expect(await join(s, "encore@exemple.com", { ip: "2001:db8:1:3::1" })).toEqual({ ok: true });
  });
});

describe("checkConfirmToken", () => {
  it("has no side effects", () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    expect(checkConfirmToken(createConfirmToken("a@b.co", ENV.WAITLIST_SECRET, T0), { env: ENV, now: T0 })).toEqual({
      ok: true,
    });
    expect(fetch).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});

describe("checkoutUrl", () => {
  it("is null until a Stripe payment link is configured", () => {
    expect(checkoutUrl({})).toBeNull();
    expect(checkoutUrl({ STRIPE_PAYMENT_LINK: "" })).toBeNull();
    expect(checkoutUrl({ STRIPE_PAYMENT_LINK: "http://buy.stripe.com/x" })).toBeNull();
    expect(checkoutUrl({ STRIPE_PAYMENT_LINK: "javascript:alert(1)" })).toBeNull();
    expect(checkoutUrl({ STRIPE_PAYMENT_LINK: "https://buy.stripe.com/test_123" })).toBe("https://buy.stripe.com/test_123");
  });
});

describe("createWaitlistFormStamp", () => {
  it("is null while the waitlist is closed", async () => {
    const { createWaitlistFormStamp } = await import("./waitlist");
    expect(createWaitlistFormStamp({ ...ENV, UPSTASH_REDIS_REST_TOKEN: "" })).toBeNull();
    expect(createWaitlistFormStamp(ENV, T0)).toBe(createFormStamp(ENV.WAITLIST_SECRET, T0));
  });
});

describe("clientIp", () => {
  const h = (init: Record<string, string>) => new Headers(init);
  const spoofed = { "x-forwarded-for": "6.6.6.6", "x-real-ip": "7.7.7.7" };

  it("on Vercel, reads x-vercel-forwarded-for and ignores a spoofed x-forwarded-for", async () => {
    const { clientIp } = await import("./waitlist");
    const headers = h({ ...spoofed, "x-vercel-forwarded-for": "1.2.3.4, 10.0.0.1" });
    expect(clientIp(headers, { TRUSTED_PROXY: "vercel" })).toBe("1.2.3.4");
    expect(clientIp(headers, { VERCEL: "1" })).toBe("1.2.3.4");
    expect(clientIp(h(spoofed), { VERCEL: "1" })).toBeNull();
  });

  it("uses the last x-forwarded-for hop only behind a declared proxy", async () => {
    const { clientIp } = await import("./waitlist");
    const headers = h({ "x-forwarded-for": "6.6.6.6, 1.2.3.4" });
    expect(clientIp(headers, { TRUSTED_PROXY: "proxy" })).toBe("1.2.3.4");
    expect(clientIp(headers, {})).toBeNull();
    expect(clientIp(headers, { TRUSTED_PROXY: "none", VERCEL: "1" })).toBeNull();
  });

  it("warns once about an unknown TRUSTED_PROXY value and trusts nothing", async () => {
    const { clientIp } = await import("./waitlist");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const headers = h({ "x-vercel-forwarded-for": "1.2.3.4", "x-forwarded-for": "1.2.3.4" });
    expect(clientIp(headers, { TRUSTED_PROXY: "cloudflare" })).toBeNull();
    expect(clientIp(headers, { TRUSTED_PROXY: "cloudflare" })).toBeNull();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0][0])).toContain("cloudflare");
  });

  it("never trusts x-real-ip, and rejects values that are not IPs", async () => {
    const { clientIp } = await import("./waitlist");
    expect(clientIp(h({ "x-real-ip": "9.9.9.9" }), { TRUSTED_PROXY: "proxy" })).toBeNull();
    expect(clientIp(h({ "x-vercel-forwarded-for": "evil<script>" }), { TRUSTED_PROXY: "vercel" })).toBeNull();
    expect(clientIp(h({ "x-vercel-forwarded-for": "2001:db8::1" }), { TRUSTED_PROXY: "vercel" })).toBe("2001:db8::1");
  });
});

describe("hardening", () => {
  it("fails closed with a WAITLIST_SECRET shorter than 32 bytes", () => {
    expect(isWaitlistOpen({ ...ENV, WAITLIST_SECRET: "x".repeat(31) })).toBe(false);
    expect(isWaitlistOpen({ ...ENV, WAITLIST_SECRET: "x".repeat(32) })).toBe(true);
  });

  it("fails closed when Redis does not acknowledge the EXPIRE", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    for (const reply of [{ error: "ERR syntax error" }, { result: null }]) {
      const s = fakeServices({ redisReply: (cmd) => (cmd === "EXPIRE" ? reply : undefined) });
      expect(await join(s)).toEqual({ ok: false, reason: "unavailable" });
      expect(s.mails()).toHaveLength(0);
      expect(s.contacts.size).toBe(0);
    }
  });

  it("puts requests without a trusted IP in one tight shared bucket", async () => {
    const s = fakeServices();
    for (let i = 0; i < LIMITS.untrusted.max; i++) {
      expect(await join(s, `ami${i}@exemple.com`, { ip: null })).toEqual({ ok: true });
    }
    expect(await join(s, "encore@exemple.com", { ip: undefined })).toEqual({ ok: false, reason: "rate_limited" });
    expect(s.counters.get("waitlist:ip:untrusted")).toBe(LIMITS.untrusted.max + 1);
  });

  it("caps confirmation e-mails at 3 per address per day", async () => {
    const s = fakeServices();
    const hour = 3_600_000;
    for (let i = 0; i < 5; i++) {
      // A new hour each time: only the daily cap applies. Fresh stamp and IP per try.
      s.counters.forEach((_, key) => key.startsWith("waitlist:email:h:") && s.counters.set(key, 0));
      const now = T0 + i * hour;
      expect(
        await joinWaitlist("ami@exemple.com", {
          env: ENV,
          fetch: s.fetch,
          now,
          ip: `1.0.0.${i}`,
          stamp: createFormStamp(ENV.WAITLIST_SECRET, now - 5_000),
        }),
      ).toEqual({ ok: true });
    }
    expect(s.mails()).toHaveLength(LIMITS.emailDay.max);
  });

  it("does not burn the per-address counters when sending fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const failing = fakeServices({ fail: /\/emails/ });
    expect(await join(failing)).toEqual({ ok: false, reason: "unavailable" });
    const emailCounters = [...failing.counters].filter(([key]) => key.startsWith("waitlist:email:"));
    expect(emailCounters).toHaveLength(2);
    expect(emailCounters.every(([, n]) => n === 0)).toBe(true);
  });

  it("gives back the hourly hit when the daily cap stops the e-mail", async () => {
    const s = fakeServices();
    await join(s);
    const day = [...s.counters.keys()].find((key) => key.startsWith("waitlist:email:d:"))!;
    const hour = day.replace(":d:", ":h:");
    s.counters.set(day, LIMITS.emailDay.max);
    s.counters.set(hour, 0);
    expect(await join(s, "ami@exemple.com", { ip: "9.9.9.9" })).toEqual({ ok: true });
    expect(s.mails()).toHaveLength(1);
    expect(s.counters.get(hour)).toBe(0);
    expect(s.counters.get(day)).toBe(LIMITS.emailDay.max);
  });
});
