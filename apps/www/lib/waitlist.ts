/**
 * Dahomey Pro waitlist, double opt-in.
 *
 * 1. joinWaitlist stores the address in a Resend audience as a *pending*
 *    contact (`unsubscribed: true`) and e-mails a signed confirmation link.
 * 2. /pro/confirm shows a button; only its POST (confirmWaitlist) marks the
 *    contact subscribed. A GET never changes anything, so mail scanners that
 *    follow links cannot confirm on the visitor's behalf.
 *
 *    Confirmation links are single-use (a marker is kept in Redis until the
 *    link expires), and a contact that is already confirmed is never touched.
 *
 * Abuse controls: honeypot field, signed minimum-time form stamp, and rate
 * limits in Upstash Redis (per trusted client IP, per address, global).
 * Every required key must be set, otherwise the waitlist stays closed.
 */

import {
  CONFIRM_TTL_MS,
  checkFormStamp,
  createConfirmToken, createFormStamp,
  keyedHash,
  verifyConfirmToken,
} from "./waitlist-token";

export type WaitlistResult = { ok: true } | { ok: false; reason: "invalid" | "unavailable" | "rate_limited" };
export type ConfirmResult = { ok: true } | { ok: false; reason: "invalid" | "expired" | "used" | "unavailable" };

type Env = Record<string, string | undefined>;

type BaseOptions = {
  /** Defaults to process.env. */
  env?: Env;
  /** Defaults to the global fetch. */
  fetch?: typeof fetch;
  /** Current time in ms, for tests. */
  now?: number;
};

export type JoinOptions = BaseOptions & {
  /** Client IP from a trusted source (see clientIp), or null when none can be trusted. */
  ip?: string | null;
  /** Value of the hidden honeypot field: humans leave it empty. */
  honeypot?: string;
  /** Signed render-time stamp from the form. */
  stamp?: string;
};

const RESEND_API = "https://api.resend.com";
const TIMEOUT_MS = 8_000;

/** Fixed windows, in seconds. */
export const LIMITS = {
  ip: { max: 5, window: 10 * 60 },
  /** Shared by every request whose IP cannot be trusted: kept tight on purpose. */
  untrusted: { max: 20, window: 60 * 60 },
  emailHour: { max: 1, window: 60 * 60 },
  emailDay: { max: 3, window: 24 * 60 * 60 },
  global: { max: 300, window: 60 * 60 },
} as const;

/** Minimum length of WAITLIST_SECRET, in bytes. */
export const MIN_SECRET_BYTES = 32;

const REQUIRED = [
  "RESEND_API_KEY",
  "RESEND_AUDIENCE_ID",
  "RESEND_FROM",
  "WAITLIST_SECRET",
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
  "SITE_URL",
] as const;

type Config = {
  apiKey: string;
  audienceId: string;
  from: string;
  secret: string;
  redisUrl: string;
  redisToken: string;
  siteUrl: string;
};

// Pragmatic check: one @, no spaces, a dot in the domain, RFC 5321 length.
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function isValidEmail(email: string): boolean {
  const value = email.trim();
  return value.length <= 254 && EMAIL.test(value);
}

const normalise = (email: string) => email.trim().toLowerCase();

function httpOrigin(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.origin : null;
  } catch {
    return null;
  }
}

/** Every key the waitlist needs, or null if one is missing. */
export function waitlistConfig(env: Env = process.env): Config | null {
  const v = Object.fromEntries(REQUIRED.map((name) => [name, env[name]?.trim() ?? ""]));
  if (REQUIRED.some((name) => !v[name])) return null;
  if (Buffer.byteLength(v.WAITLIST_SECRET, "utf8") < MIN_SECRET_BYTES) return null;
  const siteUrl = httpOrigin(v.SITE_URL);
  const redisUrl = httpOrigin(v.UPSTASH_REDIS_REST_URL);
  if (!siteUrl || !redisUrl) return null;
  return {
    apiKey: v.RESEND_API_KEY,
    audienceId: v.RESEND_AUDIENCE_ID,
    from: v.RESEND_FROM,
    secret: v.WAITLIST_SECRET,
    redisUrl,
    redisToken: v.UPSTASH_REDIS_REST_TOKEN,
    siteUrl,
  };
}

/** True when sign-ups can be taken safely: every required key is set. */
export function isWaitlistOpen(env: Env = process.env): boolean {
  return waitlistConfig(env) !== null;
}

/** A signed render-time stamp for the form, or null while the waitlist is closed. */
export function createWaitlistFormStamp(env: Env = process.env, now = Date.now()): string | null {
  const cfg = waitlistConfig(env);
  return cfg && createFormStamp(cfg.secret, now);
}

/** Rejects anything that does not look like an IP address (and caps its length). */
function ipLike(value: string | undefined): string | null {
  const ip = value?.trim();
  return ip && ip.length <= 64 && /^[0-9a-fA-F:.]+$/.test(ip) ? ip : null;
}

/**
 * Client IP for rate limiting, or null when no source can be trusted.
 *
 * TRUSTED_PROXY picks the source (on Vercel it defaults to "vercel"):
 * - "vercel": the first entry of x-vercel-forwarded-for, which Vercel's edge
 *   sets itself; x-forwarded-for sent by the client is ignored.
 * - "proxy": the last x-forwarded-for hop, i.e. the one appended by a single
 *   trusted reverse proxy in front of the app.
 * - anything else ("none", unset off Vercel): null. Headers are never trusted
 *   blindly and x-real-ip is never used; callers then share a tight bucket.
 */
const warnedModes = new Set<string>();

export function clientIp(headers: Headers, env: Env = process.env): string | null {
  const mode = env.TRUSTED_PROXY?.trim().toLowerCase() || (env.VERCEL === "1" ? "vercel" : "none");
  if (!["vercel", "proxy", "none"].includes(mode) && !warnedModes.has(mode)) {
    warnedModes.add(mode);
    console.warn(`Waitlist: unknown TRUSTED_PROXY "${mode}", no client IP is trusted (use vercel, proxy or none)`);
  }
  if (mode === "vercel") return ipLike(headers.get("x-vercel-forwarded-for")?.split(",")[0]);
  if (mode === "proxy") return ipLike(headers.get("x-forwarded-for")?.split(",").at(-1));
  return null;
}

/**
 * The Stripe payment link behind the "Acheter" button, or null while Stripe
 * is not set up (the button stays hidden). Only https links are accepted.
 */
export function checkoutUrl(env: Env = process.env): string | null {
  const link = env.STRIPE_PAYMENT_LINK?.trim();
  if (!link) return null;
  try {
    return new URL(link).protocol === "https:" ? link : null;
  } catch {
    return null;
  }
}

/**
 * Rate-limit bucket of an IP: IPv4 as is, IPv6 by /64 (one subscriber
 * usually holds a whole /64, so per-address buckets would be free to rotate).
 */
export function ipBucket(ip: string): string {
  const value = ip.toLowerCase();
  const mapped = value.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return mapped[1];
  if (!value.includes(":")) return value;
  const [head, tail = ""] = value.split("::");
  const left = head ? head.split(":") : [];
  const right = value.includes("::") && tail ? tail.split(":") : [];
  const groups = value.includes("::") ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right] : left;
  return `${groups
    .slice(0, 4)
    .map((g) => (parseInt(g || "0", 16) || 0).toString(16))
    .join(":")}::/64`;
}

/* ---------- Upstash Redis (REST) ---------- */

type RedisCommand = string[];

/** Runs commands in one Upstash pipeline; throws (fail closed) on any error reply. */
async function redis(cfg: Config, doFetch: typeof fetch, commands: RedisCommand[]): Promise<unknown[]> {
  const response = await doFetch(`${cfg.redisUrl}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.redisToken}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Redis answered ${response.status}`);
  const replies = (await response.json()) as { result?: unknown; error?: unknown }[];
  if (!Array.isArray(replies) || replies.length !== commands.length || replies.some((r) => !r || r.error !== undefined)) {
    throw new Error("Unexpected Redis reply");
  }
  return replies.map((r) => r.result);
}

/** Counts one hit in a fixed window; true while the count stays within `max`. */
async function allow(cfg: Config, doFetch: typeof fetch, key: string, limit: { max: number; window: number }) {
  const [count, expire] = await redis(cfg, doFetch, [
    ["INCR", key],
    ["EXPIRE", key, String(limit.window), "NX"],
  ]);
  if (typeof count !== "number" || typeof expire !== "number") throw new Error("Unexpected Redis reply");
  return count <= limit.max;
}

/** Gives back hits that did not lead to anything (an e-mail not sent). */
async function release(cfg: Config, doFetch: typeof fetch, keys: string[]) {
  if (keys.length) await redis(cfg, doFetch, keys.map((key) => ["DECR", key]));
}

/* ---------- Resend ---------- */

function resend(cfg: Config, doFetch: typeof fetch, path: string, method: string, body?: unknown) {
  return doFetch(`${RESEND_API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${cfg.apiKey}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

const contactPath = (cfg: Config, email?: string) =>
  `/audiences/${encodeURIComponent(cfg.audienceId)}/contacts${email ? `/${encodeURIComponent(email)}` : ""}`;

type ContactStatus = "none" | "pending" | "confirmed";

async function contactStatus(cfg: Config, doFetch: typeof fetch, email: string): Promise<ContactStatus> {
  const response = await resend(cfg, doFetch, contactPath(cfg, email), "GET");
  if (response.status === 404) return "none";
  if (!response.ok) throw new Error(`Resend answered ${response.status} on lookup`);
  const contact = (await response.json()) as { unsubscribed?: unknown };
  return contact.unsubscribed === false ? "confirmed" : "pending";
}

function confirmationEmail(link: string) {
  const text = [
    "Bonjour,",
    "",
    "Quelqu'un (sans doute toi) a demandé à rejoindre la liste d'attente de Dahomey Pro avec cette adresse.",
    "Pour confirmer, ouvre ce lien puis appuie sur « Confirmer mon inscription » :",
    link,
    "",
    "Le lien est valable 48 heures. Si tu n'as rien demandé, ignore cet e-mail : ton adresse ne recevra rien d'autre.",
    "",
    "Sêssi Olivier KAKPO, Dahomey Design",
  ].join("\n");
  const html = `<p>Bonjour,</p>
<p>Quelqu'un (sans doute toi) a demandé à rejoindre la liste d'attente de Dahomey Pro avec cette adresse.</p>
<p><a href="${link}">Confirmer mon inscription</a></p>
<p>Le lien est valable 48 heures. Si tu n'as rien demandé, ignore cet e-mail : ton adresse ne recevra rien d'autre.</p>
<p>Sêssi Olivier KAKPO, Dahomey Design</p>`;
  return { subject: "Confirme ton inscription à Dahomey Pro", text, html };
}

/* ---------- public API ---------- */

/**
 * Adds an address as a pending contact and sends the confirmation e-mail.
 * New, pending and already confirmed addresses get the same answer.
 */
export async function joinWaitlist(email: string, options: JoinOptions = {}): Promise<WaitlistResult> {
  // Bots fill every field: pretend it worked and store nothing.
  if (options.honeypot?.trim()) return { ok: true };
  if (!isValidEmail(email)) return { ok: false, reason: "invalid" };

  const cfg = waitlistConfig(options.env ?? process.env);
  if (!cfg) return { ok: false, reason: "unavailable" };

  const now = options.now ?? Date.now();
  if (!options.stamp || !checkFormStamp(options.stamp, cfg.secret, now)) return { ok: false, reason: "rate_limited" };

  const doFetch = options.fetch ?? fetch;
  const address = normalise(email);
  try {
    const ip = options.ip ? keyedHash(ipBucket(options.ip), cfg.secret) : null;
    const ipAllowed = ip
      ? await allow(cfg, doFetch, `waitlist:ip:${ip}`, LIMITS.ip)
      : await allow(cfg, doFetch, "waitlist:ip:untrusted", LIMITS.untrusted);
    if (!ipAllowed) return { ok: false, reason: "rate_limited" };
    if (!(await allow(cfg, doFetch, "waitlist:global", LIMITS.global))) return { ok: false, reason: "rate_limited" };

    const status = await contactStatus(cfg, doFetch, address);
    // Already confirmed: nothing to do, and the same answer as for anyone else.
    if (status === "confirmed") return { ok: true };
    if (status === "none") {
      const created = await resend(cfg, doFetch, contactPath(cfg), "POST", { email: address, unsubscribed: true });
      if (!created.ok && created.status !== 409) throw new Error(`Resend answered ${created.status} on create`);
    }

    // At most 1 confirmation e-mail per address per hour and 3 per day. Silent past
    // that, so it reveals nothing; hits that send nothing are given back.
    const id = keyedHash(address, cfg.secret);
    const reserved: string[] = [];
    for (const [key, limit] of [
      [`waitlist:email:h:${id}`, LIMITS.emailHour],
      [`waitlist:email:d:${id}`, LIMITS.emailDay],
    ] as const) {
      reserved.push(key);
      if (!(await allow(cfg, doFetch, key, limit))) {
        await release(cfg, doFetch, reserved);
        return { ok: true };
      }
    }
    const link = `${cfg.siteUrl}/pro/confirm?token=${encodeURIComponent(createConfirmToken(address, cfg.secret, now))}`;
    let sent: Response | null = null;
    try {
      sent = await resend(cfg, doFetch, "/emails", "POST", { from: cfg.from, to: [address], ...confirmationEmail(link) });
    } finally {
      if (!sent?.ok) await release(cfg, doFetch, reserved);
    }
    if (!sent?.ok) throw new Error(`Resend answered ${sent?.status} on send`);
    return { ok: true };
  } catch (error) {
    console.error("Waitlist: sign-up failed", error);
    return { ok: false, reason: "unavailable" };
  }
}

/** Checks a confirmation token without side effects (for the GET of /pro/confirm). */
export function checkConfirmToken(token: string, options: BaseOptions = {}): ConfirmResult {
  const cfg = waitlistConfig(options.env ?? process.env);
  if (!cfg) return { ok: false, reason: "unavailable" };
  const check = verifyConfirmToken(token, cfg.secret, options.now ?? Date.now());
  return check.ok ? { ok: true } : check;
}

/** How long the per-address consent cutoff is kept: as long as any link can live. */
const CUTOFF_TTL = String(CONFIRM_TTL_MS / 1000);

/**
 * Marks the contact subscribed. Only called from the POST of /pro/confirm.
 *
 * - Single use: a marker keyed on the verified `email|exp` (never on the raw
 *   token string) is claimed atomically with SET NX and kept until the link
 *   expires.
 * - Consent cutoff: a confirmation records its time per address; any link
 *   issued at or before it is refused, so an older unused link cannot
 *   re-subscribe someone who unsubscribed after confirming. A new sign-up
 *   issues a later link, so fresh consent still works.
 * - A contact already confirmed is left as it is.
 *
 * Resend reports pending and unsubscribed contacts alike (unsubscribed: true);
 * the marker and the cutoff are what tell them apart.
 */
export async function confirmWaitlist(token: string, options: BaseOptions = {}): Promise<ConfirmResult> {
  const cfg = waitlistConfig(options.env ?? process.env);
  if (!cfg) return { ok: false, reason: "unavailable" };
  const now = options.now ?? Date.now();
  const check = verifyConfirmToken(token, cfg.secret, now);
  if (!check.ok) return check;

  const doFetch = options.fetch ?? fetch;
  const address = keyedHash(check.email, cfg.secret);
  const marker = `waitlist:used:${keyedHash(`${check.email}|${check.exp}`, cfg.secret)}`;
  const cutoffKey = `waitlist:confirmed:${address}`;
  const ttl = String(Math.max(1, Math.ceil((check.exp - now) / 1000)));
  const issuedAt = check.exp - CONFIRM_TTL_MS;
  let claimed = false;
  let patchSent = false;
  try {
    const [set, cutoff] = await redis(cfg, doFetch, [
      ["SET", marker, "1", "NX", "EX", ttl],
      ["GET", cutoffKey],
    ]);
    if (set !== "OK") return { ok: false, reason: "used" };
    claimed = true;
    if (cutoff !== null && !(issuedAt > Number(cutoff))) return { ok: false, reason: "used" };

    const status = await contactStatus(cfg, doFetch, check.email);
    if (status === "none") return { ok: false, reason: "invalid" };
    // Already confirmed: nothing to change, same reply.
    if (status === "confirmed") return { ok: true };

    patchSent = true;
    const response = await resend(cfg, doFetch, contactPath(cfg, check.email), "PATCH", { unsubscribed: false });
    if (!response.ok) throw new Error(`Resend answered ${response.status} on confirm`);
  } catch (error) {
    console.error("Waitlist: confirmation failed", error);
    // Free the link only if nothing could have changed. Once the PATCH is out
    // (a timeout may still have been applied), the link stays used.
    if (claimed && !patchSent) await redis(cfg, doFetch, [["DEL", marker]]).catch(() => {});
    return { ok: false, reason: "unavailable" };
  }

  try {
    await redis(cfg, doFetch, [["SET", cutoffKey, String(now), "EX", CUTOFF_TTL]]);
  } catch (error) {
    // The subscription itself went through; only the cutoff for older links is missing.
    console.error("Waitlist: could not record the consent cutoff", error);
  }
  return { ok: true };
}
