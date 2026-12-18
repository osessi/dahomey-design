/*
 * The pure core of the Dahomey learning family: the SCORM 1.2 / 2004 runtime that runs inside a
 * sandboxed frame and the rules the player applies to what it says, quiz grading, and course
 * progress. No React here.
 */

/* ===================================================================== SCORM */

export type ScormVersion = "1.2" | "2004";
/** The SCORM data model of one learner on one SCO: every value is a string. */
export type ScormData = Record<string, string>;

/** SCORM error codes (2004 numbering; 1.2 content reads the same strings). */
export const SCORM_ERRORS: Record<string, string> = {
  "0": "No Error",
  "101": "General Exception",
  "103": "Already Initialized",
  "104": "Content Instance Terminated",
  "112": "Termination Before Initialization",
  "113": "Termination After Termination",
  "122": "Retrieve Data Before Initialization",
  "123": "Retrieve Data After Termination",
  "132": "Store Data Before Initialization",
  "133": "Store Data After Termination",
  "142": "Commit Before Initialization",
  "143": "Commit After Termination",
  "201": "General Argument Error",
  "301": "General Get Failure",
  "351": "General Set Failure",
  "401": "Undefined Data Model Element",
  "403": "Data Model Element Value Not Initialized",
  "404": "Data Model Element Is Read Only",
  "406": "Data Model Element Type Mismatch",
};

/** Elements the content may read but never write. */
export const SCORM_READ_ONLY = [
  "cmi.core.student_id",
  "cmi.core.student_name",
  "cmi.core.credit",
  "cmi.core.entry",
  "cmi.core.lesson_mode",
  "cmi.core.total_time",
  "cmi.launch_data",
  "cmi.learner_id",
  "cmi.learner_name",
  "cmi.credit",
  "cmi.mode",
  "cmi.entry",
  "cmi.total_time",
] as const;

/** The children each `._children` element lists. */
export const SCORM_CHILDREN: Record<string, string> = {
  "cmi.core._children": "student_id,student_name,lesson_location,credit,lesson_status,entry,score,total_time,lesson_mode,exit,session_time",
  "cmi.core.score._children": "raw,min,max",
  "cmi.objectives._children": "id,score,status",
  "cmi.interactions._children": "id,objectives,time,type,correct_responses,weighting,student_response,result,latency",
  "cmi._children":
    "comments_from_learner,comments_from_lms,completion_status,credit,entry,exit,interactions,launch_data,learner_id,learner_name,learner_preference,location,max_time_allowed,mode,objectives,progress_measure,scaled_passing_score,score,session_time,success_status,suspend_data,time_limit_action,total_time",
  "cmi.score._children": "scaled,raw,min,max",
};

/** The longest value the player keeps: SCORM 2004 allows 64,000 characters of suspend data. */
export const SCORM_MAX_VALUE = 65_536;
/** The most elements the player keeps for one SCO. */
export const SCORM_MAX_KEYS = 4_096;

/**
 * How many entries an array of the data model holds: `cmi.interactions._count` is the highest
 * index present plus one, counted from the stored keys (never read from a stored `_count`).
 */
export function countElements(cmi: ScormData, element: string): number {
  const prefix = element.slice(0, element.length - "_count".length);
  let max = -1;
  for (const key of Object.keys(cmi)) {
    if (!key.startsWith(prefix)) continue;
    const segment = key.slice(prefix.length).split(".")[0];
    if (!/^\d+$/.test(segment)) continue;
    max = Math.max(max, Number(segment));
  }
  return max + 1;
}

/** A data model element name the player accepts: `cmi.` or `adl.`, letters, digits, dots, underscores. */
export const isScormElement = (el: unknown): el is string => typeof el === "string" && el.length <= 255 && /^(cmi|adl)\.[A-Za-z0-9_.]+$/.test(el);

/** The calls the frame may report, and the shape their arguments must have. */
export const SCORM_CALLS = ["Initialize", "Terminate", "SetValue", "Commit", "GetValue"] as const;
export type ScormCall = { method: (typeof SCORM_CALLS)[number]; args: string[] };

/**
 * Reads a message from the frame, or null if it is not one of ours or is malformed. Only the
 * channel the player gave the frame is accepted; arguments are strings, bounded.
 */
export function readScormMessage(data: unknown, channel: string): ScormCall | null {
  if (!data || typeof data !== "object") return null;
  const d = data as { __dhScorm?: unknown; m?: unknown; a?: unknown };
  if (d.__dhScorm !== channel || typeof d.m !== "string" || !(SCORM_CALLS as readonly string[]).includes(d.m)) return null;
  const raw = Array.isArray(d.a) ? d.a.slice(0, 2) : [];
  if (raw.some((x) => typeof x !== "string" || x.length > SCORM_MAX_VALUE)) return null;
  const args = raw as string[];
  if ((d.m === "SetValue" || d.m === "GetValue") && !isScormElement(args[0])) return null;
  return { method: d.m as ScormCall["method"], args };
}

/** Applies one SetValue the frame reported to the player's copy of the data, with the frame's rules. */
export function applySetValue(cmi: ScormData, element: string, value: string): ScormData | null {
  if (!isScormElement(element) || (SCORM_READ_ONLY as readonly string[]).includes(element) || element.endsWith("._count") || element.endsWith("._children")) return null;
  if (element === "adl.nav.request") return null;
  if (!(element in cmi) && Object.keys(cmi).length >= SCORM_MAX_KEYS) return null;
  return { ...cmi, [element]: String(value).slice(0, SCORM_MAX_VALUE) };
}

export type ScormStatus = {
  /** Whether the learner went through the content. */
  completion: "not-attempted" | "incomplete" | "completed" | "unknown";
  /** Whether the learner passed, when the content says so. */
  success: "passed" | "failed" | "unknown";
  /** The score from 0 to 1 when the content reports one. */
  score?: number;
  /** How far the learner went, from 0 to 1, when the content reports it. */
  progress?: number;
};

const num = (s: string | undefined) => {
  if (s === undefined || s.trim() === "") return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
};
const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/** What the data says about the learner: completion, success, score and progress. */
export function scormStatus(cmi: ScormData, version: ScormVersion): ScormStatus {
  if (version === "1.2") {
    const s = cmi["cmi.core.lesson_status"];
    const raw = num(cmi["cmi.core.score.raw"]);
    const max = num(cmi["cmi.core.score.max"]) ?? 100;
    const min = num(cmi["cmi.core.score.min"]) ?? 0;
    return {
      completion: s === "completed" || s === "passed" || s === "failed" ? "completed" : s === "incomplete" || s === "browsed" ? "incomplete" : s === "not attempted" || s === undefined ? "not-attempted" : "unknown",
      success: s === "passed" ? "passed" : s === "failed" ? "failed" : "unknown",
      score: raw === undefined || max <= min ? undefined : clamp01((raw - min) / (max - min)),
    };
  }
  const c = cmi["cmi.completion_status"];
  const s = cmi["cmi.success_status"];
  const scaled = num(cmi["cmi.score.scaled"]);
  const raw = num(cmi["cmi.score.raw"]);
  const max = num(cmi["cmi.score.max"]);
  const min = num(cmi["cmi.score.min"]) ?? 0;
  const progress = num(cmi["cmi.progress_measure"]);
  return {
    completion: c === "completed" ? "completed" : c === "incomplete" ? "incomplete" : c === "not attempted" || c === undefined ? "not-attempted" : "unknown",
    success: s === "passed" ? "passed" : s === "failed" ? "failed" : "unknown",
    score: scaled !== undefined ? clamp01(scaled) : raw !== undefined && max !== undefined && max > min ? clamp01((raw - min) / (max - min)) : undefined,
    progress: progress === undefined ? undefined : clamp01(progress),
  };
}

/** A navigation request the content left before Terminate: continue, previous, or a jump. */
export function readNavRequest(request: string | null | undefined): { kind: "continue" } | { kind: "previous" } | { kind: "choice"; target: string } | null {
  if (!request || request === "_none_") return null;
  if (request === "continue") return { kind: "continue" };
  if (request === "previous") return { kind: "previous" };
  const m = request.match(/^\{target=([^}]+)\}\s*(choice|jump)$/);
  return m ? { kind: "choice", target: m[1] } : null;
}

/** What the player hands the frame at launch. */
export type BridgeInit = {
  channel: string;
  /** The origin of the page that holds the player: the only one the frame reports to. */
  host: string;
  version: ScormVersion;
  cmi: ScormData;
  learner: { id: string; name: string };
  nav: { next: boolean; previous: boolean };
  theme?: "light" | "dark";
  /** Also report reads, for the player's log. */
  log?: boolean;
};

/** JSON that is safe inside a <script> element. */
const json = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c").split(String.fromCharCode(0x2028)).join("\\u2028").split(String.fromCharCode(0x2029)).join("\\u2029");

/**
 * The body of the SCORM API the frame runs: a function of (window, parent, document).
 * It answers the content at once from the data the player handed it (SCORM calls are
 * synchronous), keeps the rules of the data model, and reports every change to the player,
 * which alone keeps, saves and navigates. Plain ES5: it runs in whatever the package expects.
 */
export function bridgeBody(init: BridgeInit): string {
  const ident = init.version === "1.2" ? ["cmi.core.student_id", "cmi.core.student_name", "cmi.core.lesson_status", "cmi.core.entry"] : ["cmi.learner_id", "cmi.learner_name", "cmi.completion_status", "cmi.entry"];
  return `"use strict";
var C=${json(init.channel)},HOST=${json(init.host)},V12=${init.version === "1.2"},LOG=${Boolean(init.log)};
var cmi=${json(init.cmi)},who=${json(init.learner)},nav=${json(init.nav)};
var KIDS=${json(SCORM_CHILDREN)},RO=${json(SCORM_READ_ONLY)},ERRS=${json(SCORM_ERRORS)},ID=${json(ident)};
var state=0,err="0",request=null;
function post(m,a){try{parent.postMessage({__dhScorm:C,m:m,a:a},HOST);}catch(x){}}
function theme(t){try{document.documentElement.setAttribute("data-host-theme",t);}catch(x){}}
${init.theme ? `theme(${json(init.theme)});` : ""}
window.addEventListener("message",function(e){if(e.source!==parent)return;var d=e.data;if(!d||d.__dhScorm!==C)return;
if(d.nav)nav={next:!!d.nav.next,previous:!!d.nav.previous};if(d.theme==="light"||d.theme==="dark")theme(d.theme);});
function count(el){var p=el.slice(0,el.length-6),max=-1;for(var k in cmi){if(k.indexOf(p)!==0)continue;var s=k.slice(p.length).split(".")[0];if(!/^\\d+$/.test(s))continue;var n=parseInt(s,10);if(n>max)max=n;}return max+1;}
function str(v){return typeof v==="string"?v:(v===null||v===undefined?"":String(v));}
var api={
Initialize:function(p){if(state===1){err="103";return "false";}if(state===2){err="104";return "false";}state=1;err="0";
cmi[ID[0]]=who.id;cmi[ID[1]]=who.name;cmi[ID[2]]=cmi[ID[2]]||"not attempted";cmi[ID[3]]=cmi["cmi.suspend_data"]?"resume":"ab-initio";
post("Initialize",[str(p)]);return "true";},
Terminate:function(p){if(state===0){err="112";return "false";}if(state===2){err="113";return "false";}state=2;err="0";post("Terminate",[str(p),request||"_none_"]);return "true";},
GetValue:function(el){el=str(el);if(state===0){err="122";return "";}if(state===2){err="123";return "";}
if(el===""){err="301";return "";}
if(el==="adl.nav.request"){err="0";return request||"_none_";}
if(el==="adl.nav.request_valid.continue"){err="0";return nav.next?"true":"false";}
if(el==="adl.nav.request_valid.previous"){err="0";return nav.previous?"true":"false";}
if(/\\._count$/.test(el)){err="0";return String(count(el));}
if(/\\._children$/.test(el)){if(KIDS[el]){err="0";return KIDS[el];}err="401";return "";}
if(el==="cmi.core.credit"||el==="cmi.credit"){err="0";return cmi[el]||"credit";}
if(el==="cmi.core.lesson_mode"||el==="cmi.mode"){err="0";return cmi[el]||"normal";}
var v=cmi[el];if(LOG)post("GetValue",[el]);if(v!==undefined){err="0";return v;}err=V12?"0":"403";return "";},
SetValue:function(el,v){el=str(el);v=str(v);if(state===0){err="132";return "false";}if(state===2){err="133";return "false";}
if(!/^(cmi|adl)\\.[A-Za-z0-9_.]+$/.test(el)||el.length>255){err="401";return "false";}
if(RO.indexOf(el)>=0||/\\._(count|children)$/.test(el)){err="404";return "false";}
if(v.length>${SCORM_MAX_VALUE}){err="351";return "false";}
if(el==="adl.nav.request"){request=v;err="0";return "true";}
cmi[el]=v;err="0";post("SetValue",[el,v]);return "true";},
Commit:function(p){if(state===0){err="142";return "false";}if(state===2){err="143";return "false";}err="0";post("Commit",[str(p)]);return "true";},
GetLastError:function(){return err;},
GetErrorString:function(c){return ERRS[str(c)]||"";},
GetDiagnostic:function(c){return ERRS[str(c)||err]||"";}};
api.LMSInitialize=api.Initialize;api.LMSFinish=api.Terminate;api.LMSGetValue=api.GetValue;api.LMSSetValue=api.SetValue;api.LMSCommit=api.Commit;
api.LMSGetLastError=api.GetLastError;api.LMSGetErrorString=api.GetErrorString;api.LMSGetDiagnostic=api.GetDiagnostic;
if(V12)window.API=api;else window.API_1484_11=api;`;
}

/** The runtime as a <script> element, run once at the top of the package's page. */
export const bridgeScript = (init: BridgeInit) => `<script>(function(window,parent,document){${bridgeBody(init)}})(window,window.parent,document);</script>`;

/** The folder a launch URL lives in: relative links of the package resolve from it. */
export function packageBase(launchUrl: string, pageUrl: string): string {
  const u = new URL(launchUrl, pageUrl);
  u.search = "";
  u.hash = "";
  u.pathname = u.pathname.replace(/[^/]*$/, "");
  return u.toString();
}

const escapeAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/**
 * The launch page with the runtime in front of everything: a <base> so the package's relative
 * links still work, a content security policy that lets it load only from its own folder
 * (no data leaves for another site), no referrer, then the runtime.
 */
export function buildSrcdoc(html: string, opts: { base: string; init: BridgeInit; network?: "package" | "open" }): string {
  const base = opts.base;
  const src = new URL(base);
  const allowed = `${src.origin}${src.pathname}`;
  const csp =
    opts.network === "open"
      ? "form-action 'none'"
      : `default-src 'none'; script-src ${allowed} 'unsafe-inline' 'unsafe-eval'; style-src ${allowed} 'unsafe-inline'; img-src ${allowed} data: blob:; media-src ${allowed} data: blob:; font-src ${allowed} data:; connect-src ${allowed}; frame-src ${allowed}; form-action 'none'`;
  const head = `<meta charset="utf-8"><base href="${escapeAttr(base)}"><meta http-equiv="Content-Security-Policy" content="${escapeAttr(csp)}"><meta name="referrer" content="no-referrer">${bridgeScript(opts.init)}`;
  const withoutBom = html.replace(/^﻿/, "");
  const headTag = withoutBom.match(/<head(\s[^>]*)?>/i);
  if (headTag && headTag.index !== undefined) {
    const at = headTag.index + headTag[0].length;
    return withoutBom.slice(0, at) + head + withoutBom.slice(at);
  }
  const htmlTag = withoutBom.match(/<html(\s[^>]*)?>/i);
  if (htmlTag && htmlTag.index !== undefined) {
    const at = htmlTag.index + htmlTag[0].length;
    return `${withoutBom.slice(0, at)}<head>${head}</head>${withoutBom.slice(at)}`;
  }
  return `<!doctype html><head>${head}</head>${withoutBom}`;
}

/**
 * The sandbox of the package frame: scripts, and forms so that a package's own form handlers run
 * (the injected policy keeps form-action 'none', so no form is ever sent). Never same-origin,
 * never top navigation, popups or downloads.
 */
export const SCORM_SANDBOX = "allow-scripts allow-forms";

/* ====================================================================== quiz */

export type QuizChoice = { id: string; label: string };

export type QuizQuestion = {
  id: string;
  prompt: string;
  /** One answer, several answers, true or false, or a short typed answer. */
  kind: "single" | "multiple" | "boolean" | "text";
  /** The choices of single and multiple questions (boolean ones get Vrai / Faux). */
  choices?: QuizChoice[];
  points?: number;
  /** A hint the learner may reveal before answering. */
  hint?: string;
};

/** The right answers of one question: choice ids, or the accepted texts of a text question. */
export type QuizKey = { correct: string[]; explanation?: string };

/** What grading one question returns. `correct` lists the right choice ids, shown after validation. */
export type QuizGrade = { correct: boolean; correctIds?: string[]; explanation?: string };

export const BOOLEAN_CHOICES = { true: "true", false: "false" } as const;

/** Folds case, accents, spaces and final punctuation so « Lac Nokoué » matches « lac nokoue ». */
export const foldAnswer = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[\s ]+/g, " ")
    .trim()
    .replace(/[.!?;:,]+$/, "")
    .trim();

/** Grades one answer against its key. Multiple answers must match exactly: no partial credit. */
export function gradeAnswer(question: QuizQuestion, key: QuizKey | undefined, answer: string[]): QuizGrade {
  if (!key) return { correct: false };
  if (question.kind === "text") {
    const given = foldAnswer(answer[0] ?? "");
    return { correct: given !== "" && key.correct.some((c) => foldAnswer(c) === given), correctIds: key.correct.slice(0, 1), explanation: key.explanation };
  }
  const want = new Set(key.correct);
  const got = new Set(answer);
  const correct = want.size > 0 && want.size === got.size && [...want].every((id) => got.has(id));
  return { correct, correctIds: [...want], explanation: key.explanation };
}

export type QuizResult = { earned: number; total: number; percent: number; passed: boolean };

/** The score of a set of grades, in points and in whole percent, against a pass mark in percent. */
export function quizScore(questions: QuizQuestion[], grades: Record<string, QuizGrade | undefined>, passMark = 70): QuizResult {
  let total = 0;
  let earned = 0;
  for (const q of questions) {
    const p = q.points ?? 1;
    total += p;
    if (grades[q.id]?.correct) earned += p;
  }
  const percent = total === 0 ? 0 : Math.round((earned / total) * 100);
  return { earned, total, percent, passed: percent >= passMark };
}

/** A seeded shuffle (mulberry32): the same seed gives the same order, on the server and in the browser. */
export function shuffled<T>(items: T[], seed: number): T[] {
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* ==================================================================== course */

/** « 4:05 », « 1:02:09 ». */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const dd = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${dd(m)}:${dd(r)}` : `${m}:${dd(r)}`;
}

/**
 * The seconds of a media the learner actually played: each `timeupdate` adds the span since the
 * last one only when it is a short step forward, so seeking ahead does not count.
 */
export function addWatched(watched: number, last: number, now: number): number {
  const step = now - last;
  return step > 0 && step < 1.5 ? watched + step : watched;
}

export type LessonState = "locked" | "available" | "started" | "done";

/** Whether each lesson is open, in order; with `sequential`, a lesson opens once the previous one is done. */
export function lessonStates(ids: string[], progress: Record<string, "started" | "done" | undefined>, sequential: boolean): Record<string, LessonState> {
  const out: Record<string, LessonState> = {};
  let open = true;
  for (const id of ids) {
    const p = progress[id];
    out[id] = p === "done" ? "done" : !open ? "locked" : p === "started" ? "started" : "available";
    if (sequential && p !== "done") open = false;
  }
  return out;
}

/** The share of lessons done, from 0 to 1. */
export const courseRatio = (ids: string[], progress: Record<string, "started" | "done" | undefined>) => (ids.length === 0 ? 0 : ids.filter((id) => progress[id] === "done").length / ids.length);
