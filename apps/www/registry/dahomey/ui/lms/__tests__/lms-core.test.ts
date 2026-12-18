import { describe, expect, it } from "vitest";
import {
  addWatched,
  applySetValue,
  bridgeBody,
  buildSrcdoc,
  countElements,
  courseRatio,
  formatClock,
  gradeAnswer,
  lessonStates,
  packageBase,
  quizScore,
  readNavRequest,
  readScormMessage,
  SCORM_SANDBOX,
  scormStatus,
  shuffled,
  type BridgeInit,
  type QuizQuestion,
} from "../lms-core";

const INIT: BridgeInit = { channel: "ch-1", host: "https://site.example", version: "2004", cmi: { "cmi.suspend_data": "x" }, learner: { id: "l1", name: "Awa" }, nav: { next: true, previous: false } };

/** Runs the frame runtime against fake windows and returns its API and what it posted. */
function runBridge(init: BridgeInit) {
  const posted: { data: { m: string; a: string[]; __dhScorm: string }; origin: string }[] = [];
  const listeners: ((e: { source: unknown; data: unknown }) => void)[] = [];
  const parent = { postMessage: (data: never, origin: string) => posted.push({ data, origin }) };
  const win: Record<string, unknown> = { addEventListener: (_: string, fn: never) => listeners.push(fn) };
  const attrs: Record<string, string> = {};
  const doc = { documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v) } };
  new Function("window", "parent", "document", bridgeBody(init))(win, parent, doc);
  const api = (win.API_1484_11 ?? win.API) as Record<string, (...a: string[]) => string>;
  return { api, posted, attrs, send: (data: unknown, source: unknown = parent) => listeners.forEach((l) => l({ source, data })), win };
}

describe("SCORM runtime in the frame", () => {
  it("answers at once, keeps the read-only rules, and reports writes to the host only", () => {
    const { api, posted } = runBridge(INIT);
    expect(api.GetValue("cmi.location")).toBe("");
    expect(api.GetLastError()).toBe("122");
    expect(api.Initialize("")).toBe("true");
    expect(api.Initialize("")).toBe("false");
    expect(api.GetLastError()).toBe("103");
    expect(api.GetValue("cmi.learner_name")).toBe("Awa");
    expect(api.GetValue("cmi.entry")).toBe("resume");
    expect(api.SetValue("cmi.learner_name", "Mallory")).toBe("false");
    expect(api.GetLastError()).toBe("404");
    expect(api.SetValue("cmi.interactions._count", "9")).toBe("false");
    expect(api.SetValue("javascript:alert(1)", "x")).toBe("false");
    expect(api.SetValue("cmi.interactions.0.id", "q1")).toBe("true");
    expect(api.SetValue("cmi.interactions.1.id", "q2")).toBe("true");
    expect(api.GetValue("cmi.interactions._count")).toBe("2");
    expect(api.GetValue("adl.nav.request_valid.continue")).toBe("true");
    expect(api.GetValue("adl.nav.request_valid.previous")).toBe("false");
    expect(api.SetValue("adl.nav.request", "continue")).toBe("true");
    expect(api.Terminate("")).toBe("true");
    expect(api.SetValue("cmi.location", "x")).toBe("false");
    expect(api.GetLastError()).toBe("133");
    expect(posted.every((p) => p.origin === "https://site.example" && p.data.__dhScorm === "ch-1")).toBe(true);
    expect(posted.map((p) => p.data.m)).toEqual(["Initialize", "SetValue", "SetValue", "Terminate"]);
    expect(posted.at(-1)!.data.a).toEqual(["", "continue"]);
  });

  it("exposes the 1.2 API with its aliases", () => {
    const { win } = runBridge({ ...INIT, version: "1.2", cmi: {} });
    const api = win.API as Record<string, (...a: string[]) => string>;
    expect(win.API_1484_11).toBeUndefined();
    expect(api.LMSInitialize("")).toBe("true");
    expect(api.LMSGetValue("cmi.core.lesson_status")).toBe("not attempted");
    expect(api.LMSGetValue("cmi.core.entry")).toBe("ab-initio");
    expect(api.LMSSetValue("cmi.core.score.raw", "80")).toBe("true");
    expect(api.LMSFinish("")).toBe("true");
  });

  it("only takes navigation and theme from its parent, on its channel", () => {
    const { api, send, attrs } = runBridge({ ...INIT, theme: "dark" });
    expect(attrs["data-host-theme"]).toBe("dark");
    api.Initialize("");
    send({ __dhScorm: "ch-1", nav: { next: false }, theme: "light" }, {});
    expect(api.GetValue("adl.nav.request_valid.continue")).toBe("true");
    send({ __dhScorm: "other", nav: { next: false } });
    expect(api.GetValue("adl.nav.request_valid.continue")).toBe("true");
    send({ __dhScorm: "ch-1", nav: { next: false }, theme: "light" });
    expect(api.GetValue("adl.nav.request_valid.continue")).toBe("false");
    expect(attrs["data-host-theme"]).toBe("light");
  });

  it("cannot be broken out of its script element by the data it carries", () => {
    const body = bridgeBody({ ...INIT, cmi: { "cmi.suspend_data": "</script><img src=x onerror=alert(1)>" }, learner: { id: "x", name: " </script>" } });
    expect(body).not.toContain("</script>");
    expect(body).not.toContain(" ");
  });
});

describe("the launch page", () => {
  it("puts base, policy, no-referrer and the runtime first, and keeps the package to its folder", () => {
    const html = buildSrcdoc('<!doctype html><html><head><title>x</title></head><body>y</body></html>', { base: "https://site.example/scorm/p/", init: INIT });
    const head = html.slice(html.indexOf("<head>") + 6);
    expect(head.startsWith('<meta charset="utf-8"><base href="https://site.example/scorm/p/">')).toBe(true);
    expect(html).toContain("connect-src https://site.example/scorm/p/;");
    expect(html).toContain("form-action 'none'");
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(html.indexOf("API_1484_11")).toBeLessThan(html.indexOf("<title>"));
    expect(buildSrcdoc("<p>bare</p>", { base: "https://a.example/", init: INIT })).toMatch(/^<!doctype html><head>[\s\S]*<\/head><p>bare<\/p>$/);
    expect(packageBase("/scorm/p/index.html?x=1#y", "https://site.example/page")).toBe("https://site.example/scorm/p/");
  });

  it("sandboxes to scripts and forms, never same-origin", () => {
    expect(SCORM_SANDBOX.split(" ").sort()).toEqual(["allow-forms", "allow-scripts"]);
  });
});

describe("the player's checks", () => {
  it("reads only well-formed messages on its channel", () => {
    expect(readScormMessage({ __dhScorm: "ch", m: "SetValue", a: ["cmi.location", "3"] }, "ch")).toEqual({ method: "SetValue", args: ["cmi.location", "3"] });
    expect(readScormMessage({ __dhScorm: "other", m: "SetValue", a: ["cmi.location", "3"] }, "ch")).toBeNull();
    expect(readScormMessage({ __dhScorm: "ch", m: "eval", a: [] }, "ch")).toBeNull();
    expect(readScormMessage({ __dhScorm: "ch", m: "SetValue", a: ["__proto__", "x"] }, "ch")).toBeNull();
    expect(readScormMessage({ __dhScorm: "ch", m: "SetValue", a: ["cmi.x", { toString: () => "x" }] }, "ch")).toBeNull();
    expect(readScormMessage({ __dhScorm: "ch", m: "SetValue", a: ["cmi.x", "a".repeat(70_000)] }, "ch")).toBeNull();
    expect(readScormMessage("string", "ch")).toBeNull();
  });

  it("applies writes with the data model's rules", () => {
    expect(applySetValue({}, "cmi.location", "p2")).toEqual({ "cmi.location": "p2" });
    expect(applySetValue({}, "cmi.learner_id", "x")).toBeNull();
    expect(applySetValue({}, "adl.nav.request", "continue")).toBeNull();
    expect(applySetValue({}, "cmi.objectives._count", "3")).toBeNull();
    expect(countElements({ "cmi.interactions.0.id": "a", "cmi.interactions.4.id": "b", "cmi.interactions._count": "99" }, "cmi.interactions._count")).toBe(5);
  });

  it("reads status, score and progress for both versions", () => {
    expect(scormStatus({}, "2004")).toMatchObject({ completion: "not-attempted", success: "unknown" });
    expect(scormStatus({ "cmi.completion_status": "completed", "cmi.success_status": "passed", "cmi.score.scaled": "0.75" }, "2004")).toMatchObject({ completion: "completed", success: "passed", score: 0.75 });
    expect(scormStatus({ "cmi.score.raw": "3", "cmi.score.max": "4", "cmi.progress_measure": "0.5" }, "2004")).toMatchObject({ score: 0.75, progress: 0.5 });
    expect(scormStatus({ "cmi.core.lesson_status": "failed", "cmi.core.score.raw": "40" }, "1.2")).toMatchObject({ completion: "completed", success: "failed", score: 0.4 });
    expect(scormStatus({ "cmi.core.lesson_status": "browsed" }, "1.2").completion).toBe("incomplete");
  });

  it("reads navigation requests", () => {
    expect(readNavRequest("_none_")).toBeNull();
    expect(readNavRequest("continue")).toEqual({ kind: "continue" });
    expect(readNavRequest("{target=evaluation}choice")).toEqual({ kind: "choice", target: "evaluation" });
    expect(readNavRequest("exitAll")).toBeNull();
  });
});

describe("quiz and course rules", () => {
  const single: QuizQuestion = { id: "q", kind: "single", prompt: "?", choices: [{ id: "a", label: "A" }, { id: "b", label: "B" }] };

  it("grades exactly, with no partial credit, and folds typed answers", () => {
    expect(gradeAnswer(single, { correct: ["a"] }, ["a"]).correct).toBe(true);
    expect(gradeAnswer({ ...single, kind: "multiple" }, { correct: ["a", "b"] }, ["a"]).correct).toBe(false);
    expect(gradeAnswer({ ...single, kind: "multiple" }, { correct: ["a", "b"] }, ["b", "a"]).correct).toBe(true);
    expect(gradeAnswer({ ...single, kind: "text" }, { correct: ["Lac Nokoué"] }, ["  lac nokoue. "]).correct).toBe(true);
    expect(gradeAnswer({ ...single, kind: "text" }, { correct: ["x"] }, [""]).correct).toBe(false);
    expect(gradeAnswer(single, undefined, ["a"]).correct).toBe(false);
  });

  it("scores in points against the pass mark", () => {
    const qs = [single, { ...single, id: "r", points: 3 }];
    expect(quizScore(qs, { q: { correct: true }, r: { correct: false } }, 70)).toEqual({ earned: 1, total: 4, percent: 25, passed: false });
    expect(quizScore(qs, { q: { correct: false }, r: { correct: true } }, 75)).toMatchObject({ percent: 75, passed: true });
  });

  it("shuffles the same way for the same seed", () => {
    const items = [1, 2, 3, 4, 5, 6];
    expect(shuffled(items, 7)).toEqual(shuffled(items, 7));
    expect(shuffled(items, 7).sort()).toEqual(items);
    expect(items).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("counts only media really played, and opens lessons in order", () => {
    expect(addWatched(10, 5, 5.25)).toBeCloseTo(10.25);
    expect(addWatched(10, 5, 60)).toBe(10);
    expect(addWatched(10, 5, 4)).toBe(10);
    expect(lessonStates(["a", "b", "c"], { a: "done", b: "started" }, true)).toEqual({ a: "done", b: "started", c: "locked" });
    expect(lessonStates(["a", "b"], {}, false)).toEqual({ a: "available", b: "available" });
    expect(courseRatio(["a", "b"], { a: "done" })).toBe(0.5);
    expect(formatClock(65)).toBe("1:05");
    expect(formatClock(3725)).toBe("1:02:05");
  });
});
