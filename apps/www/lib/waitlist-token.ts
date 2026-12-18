import { createHmac, timingSafeEqual } from "node:crypto";

/*
 * HMAC-SHA256 signed values for the waitlist, keyed with WAITLIST_SECRET.
 * A value is `base64url(payload).base64url(mac)`; each payload starts with
 * its purpose ("confirm" or "form"), so one kind can never pass as the other.
 */

export const CONFIRM_TTL_MS = 48 * 60 * 60 * 1000;
/** A form submitted sooner than this after it was rendered is treated as a bot. */
export const FORM_MIN_AGE_MS = 2_000;
/** Older forms are refused too, so a stamp cannot be harvested once and reused forever. */
export const FORM_MAX_AGE_MS = 24 * 60 * 60 * 1000;

const b64 = (value: string | Buffer) => Buffer.from(value).toString("base64url");

function mac(payload: string, secret: string): Buffer {
  return createHmac("sha256", secret).update(payload).digest();
}

function sign(payload: string, secret: string): string {
  return `${b64(payload)}.${mac(payload, secret).toString("base64url")}`;
}

const BASE64URL = /^[A-Za-z0-9_-]+$/;

/** Strict base64url: only the canonical encoding of some bytes is accepted (no padding, no other alphabet). */
function decodeCanonical(part: string): Buffer | null {
  if (!BASE64URL.test(part)) return null;
  const bytes = Buffer.from(part, "base64url");
  return bytes.toString("base64url") === part ? bytes : null;
}

/**
 * The payload of a signed value, or null when it was not signed with `secret`
 * or is not in canonical form. Node decodes base64 leniently ("=", "+", "/",
 * stray characters), so without the canonical check one signed value would
 * have many spellings.
 */
function unsign(value: string, secret: string): string | null {
  const [body, signature, ...rest] = value.split(".");
  if (body === undefined || signature === undefined || rest.length > 0) return null;
  const payloadBytes = decodeCanonical(body);
  const given = decodeCanonical(signature);
  if (!payloadBytes || !given) return null;
  const payload = payloadBytes.toString("utf8");
  // Rejects payloads that are not valid UTF-8 (they would not round-trip).
  if (b64(payload) !== body) return null;
  const expected = mac(payload, secret);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return payload;
}

/** Keyed hash, so rate-limit keys never hold an address or an IP in clear. */
export function keyedHash(value: string, secret: string): string {
  return createHmac("sha256", secret).update(`key|${value}`).digest("hex").slice(0, 32);
}

/* ---------- confirmation link: HMAC over email|exp ---------- */

export function createConfirmToken(email: string, secret: string, now = Date.now()): string {
  return sign(`confirm|${email}|${now + CONFIRM_TTL_MS}`, secret);
}

export type ConfirmTokenCheck = { ok: true; email: string; exp: number } | { ok: false; reason: "invalid" | "expired" };

export function verifyConfirmToken(token: string, secret: string, now = Date.now()): ConfirmTokenCheck {
  const payload = unsign(token, secret);
  if (!payload) return { ok: false, reason: "invalid" };
  const parts = payload.split("|");
  if (parts.length < 3 || parts[0] !== "confirm") return { ok: false, reason: "invalid" };
  const exp = Number(parts.at(-1));
  const email = parts.slice(1, -1).join("|");
  if (!Number.isSafeInteger(exp) || !email) return { ok: false, reason: "invalid" };
  if (now > exp) return { ok: false, reason: "expired" };
  return { ok: true, email, exp };
}

/* ---------- form stamp: signed render time ---------- */

export function createFormStamp(secret: string, now = Date.now()): string {
  return sign(`form|${now}`, secret);
}

/** True when the stamp is ours and the form was rendered between 2 s and 24 h ago. */
export function checkFormStamp(stamp: string, secret: string, now = Date.now()): boolean {
  const payload = unsign(stamp, secret);
  if (!payload) return false;
  const [kind, time, ...rest] = payload.split("|");
  const renderedAt = Number(time);
  if (kind !== "form" || rest.length > 0 || !Number.isSafeInteger(renderedAt)) return false;
  const age = now - renderedAt;
  return age >= FORM_MIN_AGE_MS && age <= FORM_MAX_AGE_MS;
}
