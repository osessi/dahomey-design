import { describe, expect, it } from "vitest";
import {
  activeHref,
  auditKind,
  countLabel,
  dayBucket,
  diffFields,
  endpointProblem,
  fold,
  generateSecret,
  groupByDay,
  initials,
  maskSecret,
  otpGroups,
  parseEmails,
  progressOf,
  relativeTime,
  sanitizeOtp,
  statusesFor,
  successRate,
  toCsv,
  wouldOrphan,
} from "../app-core";

describe("navigation", () => {
  it("lights the most precise entry that contains the page", () => {
    const hrefs = ["/", "/ecole", "/ecole/classes", "/reglages"];
    expect(activeHref(hrefs, "/ecole/classes/3e-b")).toBe("/ecole/classes");
    expect(activeHref(hrefs, "/ecole/eleves")).toBe("/ecole");
    expect(activeHref(hrefs, "/ecole/")).toBe("/ecole");
    expect(activeHref(hrefs, "/")).toBe("/");
    expect(activeHref(hrefs, "/ecoles")).toBeUndefined();
    expect(activeHref(hrefs, "/reglages?tab=equipe")).toBe("/reglages");
  });

  it("writes counts as badges do", () => {
    expect(countLabel(0)).toBeNull();
    expect(countLabel(undefined)).toBeNull();
    expect(countLabel(7)).toBe("7");
    expect(countLabel(140)).toBe("99+");
    expect(countLabel(12, 9)).toBe("9+");
  });

  it("takes initials from names and addresses", () => {
    expect(initials("Afi Mensah")).toBe("AM");
    expect(initials("fifame.dossou@exemple.bj")).toBe("FD");
    expect(initials("Kossi")).toBe("K");
    expect(fold("Fifamè Élodie")).toBe("fifame elodie");
  });
});

describe("one-time codes", () => {
  it("keeps digits, or lower-case letters and digits, up to the length", () => {
    expect(sanitizeOtp("48 26-15 9", "numeric", 6)).toBe("482615");
    expect(sanitizeOtp("Ab-3 9z!", "alphanumeric", 6)).toBe("ab39z");
    expect(sanitizeOtp("", "numeric", 6)).toBe("");
  });

  it("splits the cells in groups", () => {
    expect(otpGroups(6, 3)).toEqual([
      [0, 1, 2],
      [3, 4, 5],
    ]);
    expect(otpGroups(5, 2)).toEqual([[0, 1], [2, 3], [4]]);
    expect(otpGroups(4, 0)).toEqual([[0, 1, 2, 3]]);
  });
});

describe("dates", () => {
  const now = new Date(2026, 11, 9, 15, 0).getTime();
  it("says how long ago, in French and English", () => {
    expect(relativeTime(now - 20_000, now)).toBe("à l'instant");
    expect(relativeTime(now - 5 * 60_000, now)).toMatch(/^il\sy\sa\s5\smin/);
    expect(relativeTime(now - 3 * 3_600_000, now)).toMatch(/^il\sy\sa\s3\sh/);
    expect(relativeTime(now - 26 * 3_600_000, now)).toBe("hier");
    expect(relativeTime(now + 2 * 86_400_000, now)).toBe("après-demain");
    expect(relativeTime(now - 5 * 60_000, now, "en")).toMatch(/^5\smin\. ago$/);
  });

  it("groups by day bucket, newest first, without empty buckets", () => {
    expect(dayBucket(new Date(2026, 11, 9, 0, 5), now)).toBe("today");
    expect(dayBucket(new Date(2026, 11, 8, 23, 59), now)).toBe("yesterday");
    expect(dayBucket(new Date(2026, 11, 4), now)).toBe("week");
    expect(dayBucket(new Date(2026, 10, 1), now)).toBe("earlier");
    const items = [{ at: now - 86_400_000 }, { at: now - 60_000 }, { at: now - 10 * 86_400_000 }, { at: now - 120_000 }];
    const groups = groupByDay(items, (i) => i.at, now);
    expect(groups.map((g) => g.bucket)).toEqual(["today", "yesterday", "earlier"]);
    expect(groups[0].items.map((i) => i.at)).toEqual([now - 60_000, now - 120_000]);
  });
});

describe("secrets", () => {
  it("mints random prefixed secrets of unambiguous characters", () => {
    const a = generateSecret("dh_live", 32);
    const b = generateSecret("dh_live", 32);
    expect(a).toMatch(/^dh_live_[a-km-zA-HJ-NP-Z2-9]{32}$/);
    expect(a).not.toBe(b);
    expect(generateSecret("", 8)).toHaveLength(8);
  });

  it("shows only the prefix and four characters", () => {
    expect(maskSecret("dh_live_Ab12Cd34Ef")).toBe("dh_live_Ab12…");
    expect(maskSecret("abcdefgh")).toBe("abcd…");
  });
});

describe("webhook addresses", () => {
  it("accepts public https addresses", () => {
    expect(endpointProblem("https://crm.exemple.bj/hooks")).toBeNull();
    expect(endpointProblem("  https://api.exemple.com:8443/v1/events  ")).toBeNull();
  });

  it("refuses, with a reason, what a webhook cannot use", () => {
    expect(endpointProblem("")).toBe("empty");
    expect(endpointProblem("exemple.bj/hooks")).toBe("invalid");
    expect(endpointProblem("http://exemple.bj/hooks")).toBe("not-https");
    expect(endpointProblem("https://user:pass@exemple.bj")).toBe("credentials");
    expect(endpointProblem("https://localhost:3000/hooks")).toBe("private");
    expect(endpointProblem("https://192.168.1.20/hooks")).toBe("private");
    expect(endpointProblem("https://10.0.0.4")).toBe("private");
    expect(endpointProblem("https://172.20.1.1")).toBe("private");
    expect(endpointProblem("https://intranet/hooks")).toBe("private");
    expect(endpointProblem("https://[::1]/hooks")).toBe("private");
    expect(endpointProblem("https://172.32.0.1")).toBeNull();
  });

  it("rates deliveries", () => {
    expect(successRate([])).toBeNull();
    expect(successRate([{ ok: true }, { ok: true }, { ok: false }])).toBe(67);
  });
});

describe("audit", () => {
  it("reads the nature of an action from its last verb", () => {
    expect(auditKind("member.invite")).toBe("create");
    expect(auditKind("key.revoke")).toBe("delete");
    expect(auditKind("contact.export")).toBe("access");
    expect(auditKind("workspace.update")).toBe("update");
    expect(auditKind("plan")).toBe("update");
  });

  it("lists the changed fields only", () => {
    expect(diffFields({ role: "viewer", name: "Fifamè" }, { role: "member", name: "Fifamè", team: "B" })).toEqual([
      { field: "role", from: "viewer", to: "member" },
      { field: "team", from: undefined, to: "B" },
    ]);
  });

  it("writes CSV with quotes where needed and a BOM", () => {
    const csv = toCsv(["a", "b"], [["x, y", 'il a dit "oui"'], [null, 3]]);
    expect(csv.startsWith("﻿")).toBe(true);
    expect(csv.slice(1).split("\r\n")).toEqual(["a,b", '"x, y","il a dit ""oui"""', ",3"]);
  });

  it("neutralises cells a spreadsheet would read as a formula", () => {
    const csv = toCsv(["a"], [["=HYPERLINK(\"x\")"], ["+1"], ["-2"], ["@SUM(A1)"], ["ok"]]);
    expect(csv.slice(1).split("\r\n")).toEqual(["a", '"\'=HYPERLINK(""x"")"', "'+1", "'-2", "'@SUM(A1)", "ok"]);
  });
});

describe("progress", () => {
  it("counts required steps only", () => {
    expect(progressOf([{ status: "done" }, { status: "current" }, { status: "optional" }])).toEqual({ done: 1, total: 2, ratio: 0.5, complete: false });
    expect(progressOf([{ status: "done" }, { status: "optional" }]).complete).toBe(true);
    expect(progressOf([]).ratio).toBe(1);
  });

  it("derives statuses from a position", () => {
    expect(statusesFor([{}, {}, { optional: true }, {}], 1)).toEqual(["done", "current", "optional", "pending"]);
  });
});

describe("members", () => {
  it("parses pasted addresses, deduplicated, invalid ones apart", () => {
    expect(parseEmails("Afi@Exemple.bj, kossi@exemple.bj;\nafi@exemple.bj <fifame@exemple.bj> pas-une-adresse")).toEqual({
      valid: ["afi@exemple.bj", "kossi@exemple.bj", "fifame@exemple.bj"],
      invalid: ["pas-une-adresse"],
    });
  });

  it("never leaves the team without an owner", () => {
    const team = [
      { id: "a", role: "owner" },
      { id: "b", role: "admin" },
      { id: "c", role: "owner", status: "invited" },
    ];
    expect(wouldOrphan(team, "a")).toBe(true);
    expect(wouldOrphan(team, "a", "admin")).toBe(true);
    expect(wouldOrphan(team, "a", "owner")).toBe(false);
    expect(wouldOrphan(team, "b")).toBe(false);
    expect(wouldOrphan([...team, { id: "d", role: "owner" }], "a")).toBe(false);
  });
});
