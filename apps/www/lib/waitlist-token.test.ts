import { describe, expect, it } from "vitest";
import {
  CONFIRM_TTL_MS,
  checkFormStamp,
  createConfirmToken,
  createFormStamp,
  keyedHash,
  verifyConfirmToken,
} from "./waitlist-token";

const SECRET = "s3cret";
const T0 = 1_800_000_000_000;

function tamper(token: string, payload: string) {
  const [, mac] = token.split(".");
  return `${Buffer.from(payload).toString("base64url")}.${mac}`;
}

describe("confirmation token", () => {
  it("round-trips the address within 48 h", () => {
    const token = createConfirmToken("ami@exemple.com", SECRET, T0);
    expect(verifyConfirmToken(token, SECRET, T0 + CONFIRM_TTL_MS)).toEqual({
      ok: true,
      email: "ami@exemple.com",
      exp: T0 + CONFIRM_TTL_MS,
    });
  });

  it("expires after 48 h", () => {
    const token = createConfirmToken("ami@exemple.com", SECRET, T0);
    expect(verifyConfirmToken(token, SECRET, T0 + CONFIRM_TTL_MS + 1)).toEqual({ ok: false, reason: "expired" });
  });

  it("rejects a tampered address or expiry", () => {
    const token = createConfirmToken("ami@exemple.com", SECRET, T0);
    expect(verifyConfirmToken(tamper(token, `confirm|autre@exemple.com|${T0 + CONFIRM_TTL_MS}`), SECRET, T0).ok).toBe(
      false,
    );
    expect(verifyConfirmToken(tamper(token, `confirm|ami@exemple.com|${T0 * 2}`), SECRET, T0).ok).toBe(false);
    expect(verifyConfirmToken(`${token}x`, SECRET, T0).ok).toBe(false);
    expect(verifyConfirmToken("", SECRET, T0).ok).toBe(false);
    expect(verifyConfirmToken("a.b.c", SECRET, T0).ok).toBe(false);
  });

  it("accepts only the canonical spelling", () => {
    let token = "";
    for (let i = 0; !/[-_]/.test(token); i++) token = createConfirmToken(`ami${i}@exemple.com`, SECRET, T0);
    const [body, sig] = token.split(".");
    expect(verifyConfirmToken(token, SECRET, T0).ok).toBe(true);
    for (const variant of [
      `${token}=`,
      `${body}==.${sig}`,
      token.replaceAll("-", "+").replaceAll("_", "/"),
      `${body.slice(0, 5)}\n${body.slice(5)}.${sig}`,
      `${body.slice(0, 5)}!${body.slice(5)}.${sig}`,
      `${body}.${sig} `,
      `.${sig}`,
      `${body}.`,
    ]) {
      expect(verifyConfirmToken(variant, SECRET, T0)).toEqual({ ok: false, reason: "invalid" });
    }
  });

  it("rejects a payload that is not valid UTF-8", () => {
    const bytes = Buffer.from([0xff, 0xfe]);
    const forged = `${bytes.toString("base64url")}.${Buffer.alloc(32).toString("base64url")}`;
    expect(verifyConfirmToken(forged, SECRET, T0).ok).toBe(false);
  });

  it("rejects a token signed with another secret", () => {
    expect(verifyConfirmToken(createConfirmToken("ami@exemple.com", "other", T0), SECRET, T0)).toEqual({
      ok: false,
      reason: "invalid",
    });
  });

  it("cannot be used as a form stamp, nor the reverse", () => {
    expect(checkFormStamp(createConfirmToken("a@b.co", SECRET, T0), SECRET, T0 + 5_000)).toBe(false);
    expect(verifyConfirmToken(createFormStamp(SECRET, T0), SECRET, T0).ok).toBe(false);
  });
});

describe("form stamp", () => {
  it("refuses forms sent less than 2 s after render", () => {
    const stamp = createFormStamp(SECRET, T0);
    expect(checkFormStamp(stamp, SECRET, T0 + 500)).toBe(false);
    expect(checkFormStamp(stamp, SECRET, T0 + 1_999)).toBe(false);
    expect(checkFormStamp(stamp, SECRET, T0 + 2_000)).toBe(true);
  });

  it("refuses stale, forged or tampered stamps", () => {
    const stamp = createFormStamp(SECRET, T0);
    expect(checkFormStamp(stamp, SECRET, T0 + 25 * 60 * 60 * 1000)).toBe(false);
    expect(checkFormStamp(createFormStamp("other", T0), SECRET, T0 + 5_000)).toBe(false);
    expect(checkFormStamp(tamper(stamp, `form|${T0 - 60_000}`), SECRET, T0 + 5_000)).toBe(false);
    expect(checkFormStamp("nope", SECRET, T0 + 5_000)).toBe(false);
  });
});

describe("keyedHash", () => {
  it("is stable and does not reveal the input", () => {
    expect(keyedHash("1.2.3.4", SECRET)).toBe(keyedHash("1.2.3.4", SECRET));
    expect(keyedHash("1.2.3.4", SECRET)).not.toContain("1.2.3.4");
    expect(keyedHash("1.2.3.4", "other")).not.toBe(keyedHash("1.2.3.4", SECRET));
  });
});
