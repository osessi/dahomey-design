/**
 * Agent CLI Core, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** @registry part-of="agent-cli-core" */
/**
 * The looks. Each preset is a token set (colours, corners) plus a skin: where things sit and which glyphs and words
 * they use. One set of parts reads the skin, so a buyer's own look is a skin and a `style` with the same token names.
 */

export type AgentCliPreset = "neutral" | "claude-like" | "codex-like" | "grok-like" | "opencode-like" | "antigravity-like" | "hermes-like" | "pi-like";

export const PRESETS: AgentCliPreset[] = ["neutral", "claude-like", "codex-like", "grok-like", "opencode-like", "antigravity-like", "hermes-like", "pi-like"];

export interface Skin {
  /** legend: a framed box, the name set into its top edge; card: a framed box with model and directory rows;
   * status: one line, directory left and context right; bar: a tinted top bar; launch: a mark, the product and a news
   * rail; panel: a rounded box, the title centred in its edge, the model and folder beside the toolsets; compact: the
   * name and version, then a line of keys. */
  header: "legend" | "card" | "status" | "bar" | "launch" | "panel" | "compact";
  /** row: a full-width tinted row; plain: the glyph and the text; rail: a tinted row with an accent edge. */
  user: "row" | "plain" | "rail";
  /** call: Name(args) with the result on a hooked line; exec: verb and target on one line; line: a quiet verb and a
   * coloured target, a card while it runs; plain: a dot, the name and the target; icon: a quiet row with an icon
   * per tool, or a tinted panel when it has output; block: a full-width tinted block, its tint by state. */
  tool: "call" | "exec" | "line" | "plain" | "icon" | "block";
  /** Before a tool row, coloured by state; empty for the neutral dot. */
  bullet: string;
  /** Before a tool's result line. */
  result: string;
  /** Before the agent's own text; null for none, "" for the neutral dot. */
  say: string | null;
  /** Before a finished thought. */
  thought: string;
  /** The prompt glyph in the input and the echo. */
  prompt: string;
  /** rules: a line above and below; surface: a tinted band with no border; box: a bordered box; rail: a tinted band
   * with an accent edge, and the mode and model on a line under the text. */
  input: "rules" | "surface" | "box" | "rail";
  /** The model and mode sit in the input's bottom edge. */
  inputLegend: boolean;
  /** Where the slash menu opens: a floating box over the input, or a list in line above or below it. */
  menu: "popup" | "above" | "below";
  /** The highlighted menu row carries the pointer. */
  menuPointer: boolean;
  /** frame: a box with the title in its edge; list: a plain numbered list; gutter: an edge line at the left; box: a
   * bordered panel; chips: a tinted panel with an accent edge and the choices as chips in a footer. */
  permission: "frame" | "list" | "gutter" | "box" | "chips";
  /** A box permission leads with the look's question, in the warning colour, over the title. */
  boxQuestion?: boolean;
  /** Choices read as radios: (●) and (○). */
  radios: boolean;
  /** The highlighted choice's pointer. */
  pointer: string;
  /** framed: a box of numbered rows; box: framed with a header row; text: coloured text only; gutter: an edge line. */
  diff: "framed" | "box" | "text" | "gutter";
  /** line: hints left, segments right; lead: segments left, hints right; bar: a tinted bar with the mode as a badge;
   * plain: segments only, from the left, with the hints on a row under them; stack: segments right, then the hints (the
   * mode line) on a row of their own. */
  status: "line" | "lead" | "bar" | "plain" | "stack";
  /** Under the header bar, the launch screen: a block-letter wordmark, the version and the start commands. */
  wordmark?: boolean;
  /** An exec row's target sits in brackets: "Ran (make test)". */
  argParens?: boolean;
  /** The mode leads the status line with this glyph, coloured, instead of sitting with the segments. */
  modeGlyph?: string;
  spinner: readonly string[];
  todo: readonly [pending: string, active: string, done: string];
  words: {
    thinking: (s: string) => string;
    thought: (s: string) => string;
    /** The busy line. */
    working: string;
    /** Muted text after the busy line; `s` is the time so far. */
    workingHint: (s: string) => string;
    todos: string;
    question: (tool: string) => string;
    choices: (tool: string) => [string, string, string];
    /** The keys under a permission prompt. */
    permissionHint: string;
    hints: string;
    /** The input's placeholder when none is passed; `agent` is who is running. */
    placeholder?: (agent: string) => string;
    /** A finished diff's one line summary. */
    changed: (path: string, added: number, removed: number) => string;
  };
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const isShell = (tool: string) => /^(bash|shell|run|exec)$/i.test(tool);

const BASE_WORDS: Skin["words"] = {
  thinking: (s) => `Thinking ${s}`,
  thought: (s) => `Thought for ${s}`,
  working: "Working",
  workingHint: (s) => s,
  todos: "Plan",
  question: () => "Go ahead?",
  choices: (tool) => ["Allow once", `Allow ${tool || "this tool"} for the rest of the session`, "Deny, and say what to do instead"],
  permissionHint: "1-3 pick · ↑↓ move · enter choose · esc deny",
  hints: "enter send · / commands",
  changed: (path, a, r) => `${path}: ${plural(a, "line", "lines")} added, ${r} removed`,
};

const BRAILLE = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

export const SKINS: Record<AgentCliPreset, Skin> = {
  neutral: {
    header: "bar",
    user: "row",
    tool: "plain",
    bullet: "",
    result: "└",
    say: "",
    thought: "∴",
    prompt: "›",
    input: "box",
    inputLegend: false,
    menu: "popup",
    menuPointer: false,
    permission: "box",
    radios: false,
    pointer: "›",
    diff: "box",
    status: "line",
    spinner: ["◜", "◠", "◝", "◞", "◡", "◟"],
    todo: ["○", "◔", "●"],
    words: BASE_WORDS,
  },
  "claude-like": {
    header: "legend",
    user: "row",
    tool: "call",
    bullet: "⏺",
    result: "⎿",
    say: "⏺",
    thought: "∴",
    prompt: "❯",
    input: "rules",
    inputLegend: false,
    menu: "below",
    menuPointer: true,
    permission: "frame",
    radios: false,
    pointer: "❯",
    diff: "framed",
    status: "stack",
    modeGlyph: "⏵⏵",
    spinner: ["·", "✢", "✳", "✶", "✻", "✽", "✻", "✶", "✳", "✢"],
    todo: ["◻", "◼", "✔"],
    words: {
      ...BASE_WORDS,
      thinking: (s) => `Thinking… (${s})`,
      working: "Working…",
      workingHint: (s) => `(${s} · esc to stop)`,
      todos: "Todos",
      question: (tool) => (isShell(tool) ? "Run this command?" : "Go ahead with this?"),
      choices: (tool) => ["Yes", `Yes, and allow ${tool || "this tool"} for this session`, "No, and tell the agent what to do instead"],
      permissionHint: "enter to choose · esc to say no",
      hints: "? for shortcuts",
      placeholder: () => 'Try "how do I log an error?"',
      changed: (path, a, r) => `Changed ${path}: ${plural(a, "addition", "additions")}, ${plural(r, "removal", "removals")}`,
    },
  },
  "codex-like": {
    header: "card",
    user: "plain",
    tool: "exec",
    bullet: "•",
    result: "└",
    say: "•",
    thought: "•",
    prompt: "›",
    input: "surface",
    inputLegend: false,
    menu: "above",
    menuPointer: true,
    permission: "list",
    radios: false,
    pointer: "›",
    diff: "text",
    status: "plain",
    spinner: ["•", "◦"],
    todo: ["□", "■", "✔"],
    words: {
      ...BASE_WORDS,
      thinking: (s) => `Thinking (${s})`,
      workingHint: (s) => `(${s} • esc to interrupt)`,
      todos: "Updated plan",
      question: (tool) => (isShell(tool) ? "Run this command?" : `Let ${tool || "the tool"} make this change?`),
      choices: (tool) => ["Yes, this time", `Yes, and stop asking about ${tool || "this tool"}`, "No, say what to do instead"],
      permissionHint: "enter to confirm · esc to say no",
      hints: "← for agents · ? for shortcuts",
      placeholder: (agent) => `Ask ${agent || "the agent"} to do anything`,
      changed: (path, a, r) => `${path} (+${a} -${r})`,
    },
  },
  "grok-like": {
    header: "status",
    user: "plain",
    tool: "line",
    bullet: "◆",
    result: "↳",
    say: null,
    thought: "◆",
    prompt: "❯",
    input: "box",
    inputLegend: true,
    menu: "above",
    menuPointer: true,
    permission: "gutter",
    radios: true,
    pointer: "❯",
    diff: "gutter",
    status: "line",
    spinner: BRAILLE,
    todo: ["○", "◐", "●"],
    words: {
      ...BASE_WORDS,
      thinking: (s) => `Thinking… (${s})`,
      working: "Waiting for the model…",
      todos: "Tasks",
      question: () => "Allow this?",
      choices: (tool) => ["Yes, go ahead", `Yes, and allow ${tool || "this tool"} from now on`, "No, and give new instructions"],
      permissionHint: "1-3:pick │ enter:choose │ esc:say no",
      hints: "Shift+Tab:mode │ /:commands │ Esc:stop",
      changed: (path, a, r) => `${path}  +${a} -${r}`,
    },
  },
  "opencode-like": {
    header: "bar",
    wordmark: true,
    user: "rail",
    tool: "icon",
    bullet: "",
    result: "",
    say: null,
    thought: "∴",
    prompt: "",
    input: "rail",
    inputLegend: false,
    menu: "popup",
    menuPointer: false,
    permission: "chips",
    radios: false,
    pointer: "▸",
    diff: "box",
    status: "line",
    spinner: ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"],
    todo: ["[ ]", "[•]", "[✓]"],
    words: {
      ...BASE_WORDS,
      thought: (s) => `Thought ${s}`,
      todos: "# Todos",
      question: () => "Permission required",
      choices: () => ["Allow once", "Always allow", "Reject"],
      permissionHint: "⇆ select · enter confirm",
      hints: "tab agents · ctrl+p commands",
      changed: (path, a, r) => `${path}  +${a} -${r}`,
    },
  },
  "antigravity-like": {
    header: "launch",
    user: "plain",
    tool: "exec",
    argParens: true,
    bullet: "●",
    result: "└",
    say: null,
    thought: "∴",
    prompt: ">",
    input: "rules",
    inputLegend: false,
    menu: "below",
    menuPointer: true,
    permission: "list",
    radios: false,
    pointer: ">",
    diff: "framed",
    status: "line",
    spinner: ["⣾", "⣽", "⣻", "⢿", "⡿", "⣟", "⣯", "⣷"],
    todo: ["○", "◐", "●"],
    words: {
      ...BASE_WORDS,
      thinking: (s) => `Thinking... ${s}`,
      working: "Generating...",
      workingHint: () => "esc to cancel",
      todos: "Plan",
      question: (tool) => (isShell(tool) ? "Run this command?" : "Accept this file edit?"),
      choices: (tool) => (isShell(tool) ? ["Yes, run command", "Yes, and always allow in this conversation", "No, cancel"] : ["Yes, accept this change", "Yes, and auto-approve file edits", "No, reject this change"]),
      permissionHint: "↑/↓ Navigate · enter Confirm · esc to cancel",
      hints: "? for shortcuts",
      placeholder: () => "Auto mode: edits & safe commands auto-approved (shift+tab to cycle)",
      changed: (path, a, r) => `${path} (+${a} -${r})`,
    },
  },
  "hermes-like": {
    header: "panel",
    user: "plain",
    tool: "plain",
    bullet: "┊",
    result: "└",
    say: null,
    thought: "▸",
    prompt: "❯",
    input: "rules",
    inputLegend: false,
    menu: "below",
    menuPointer: false,
    permission: "box",
    boxQuestion: true,
    radios: false,
    pointer: "❯",
    diff: "framed",
    status: "lead",
    spinner: BRAILLE,
    todo: ["[ ]", "[>]", "[x]"],
    words: {
      ...BASE_WORDS,
      thinking: (s) => `Thinking ${s}`,
      thought: (s) => `Thought for ${s}`,
      working: "pondering…",
      workingHint: (s) => `· ${s}`,
      todos: "Todo",
      question: () => "⚠ Dangerous command",
      choices: () => ["Allow once", "Allow for this session", "Deny"],
      permissionHint: "↑/↓ select · enter confirm · 1-3 quick pick · esc deny",
      hints: "/ commands · @ files · ! shell",
      changed: (path, a, r) => `${path}  +${a} -${r}`,
    },
  },
  "pi-like": {
    header: "compact",
    user: "row",
    tool: "block",
    bullet: "",
    result: "",
    say: null,
    thought: "",
    prompt: "",
    input: "rules",
    inputLegend: false,
    menu: "below",
    menuPointer: false,
    permission: "list",
    radios: false,
    pointer: "→",
    diff: "text",
    status: "plain",
    spinner: BRAILLE,
    todo: ["○", "◐", "✓"],
    words: {
      ...BASE_WORDS,
      thinking: () => "Thinking...",
      thought: (s) => `Thought for ${s}`,
      working: "Working",
      workingHint: () => "(escape to interrupt)",
      todos: "Todos",
      question: (tool) => (isShell(tool) ? "Dangerous command. Allow?" : "Allow this change?"),
      choices: () => ["Yes", "Yes, for this session", "No"],
      permissionHint: "↑↓ navigate · enter select · escape cancel",
      hints: "",
      changed: (path, a, r) => `${path}  +${a} -${r}`,
    },
  },
};

/** What an exec-style row says for a tool: "Ran", "Read", "Edited"; anything else is "Called Tool(args)". */
export function toolVerb(tool: string): { verb: string; called: boolean } {
  const t = tool.toLowerCase();
  if (isShell(t)) return { verb: "Ran", called: false };
  if (t === "read" || t === "view" || t === "open") return { verb: "Read", called: false };
  if (t === "edit" || t === "update" || t === "patch" || t === "multiedit") return { verb: "Edited", called: false };
  if (t === "write" || t === "create") return { verb: "Wrote", called: false };
  if (t === "search" || t === "grep" || t === "glob" || t === "find" || t === "list") return { verb: "Searched", called: false };
  if (t === "fetch" || t === "webfetch") return { verb: "Fetched", called: false };
  return { verb: "Called", called: true };
}

/*
 * Tokens per look, light and dark. Each preset sets the colours its CLI is seen in; the neutral one follows the site.
 * arg: a tool's arguments or target; say: the agent's text; dim: rules, brackets and line numbers; ask: a permission
 * prompt's edge; menu: the highlighted slash command; model and cwd: the status line's own colours.
 * The grok-like mark's sweep (opt-in, still under reduced motion) loops on its own period, --cli-shimmer-period: it
 * matches the CLI's resting mark, so the motion guard's loop rule covers it.
 */
export const TOKENS = `
[data-slot="agent-cli"]{--cli-bg:var(--card);--cli-fg:var(--card-foreground);--cli-say:var(--cli-fg);--cli-muted:var(--muted-foreground);--cli-dim:color-mix(in oklab,var(--muted-foreground) 65%,var(--card));--cli-border:var(--border);--cli-head:color-mix(in oklab,var(--muted) 45%,var(--card));--cli-accent:var(--foreground);--cli-arg:var(--cli-muted);--cli-user:color-mix(in oklab,var(--muted) 70%,var(--card));--cli-user-fg:var(--cli-fg);--cli-panel:color-mix(in oklab,var(--muted) 40%,var(--card));--cli-input-bg:transparent;--cli-input-border:var(--border);--cli-frame:var(--border);--cli-ask:var(--cli-warn);--cli-menu:var(--cli-accent);--cli-model:var(--cli-muted);--cli-cwd:var(--cli-muted);--cli-radius:14px;--cli-input-radius:10px;--cli-dot:9999px;--cli-ok:var(--brand-3);--cli-err:var(--destructive);--cli-warn:var(--primary);--cli-add:var(--brand-3);--cli-del:var(--destructive);--cli-add-bg:color-mix(in oklab,var(--brand-3) 14%,transparent);--cli-del-bg:color-mix(in oklab,var(--destructive) 12%,transparent);--cli-hunk:var(--cli-muted);--cli-sel:color-mix(in oklab,var(--cli-accent) 12%,transparent);--cli-badge-fg:var(--background)}
.dark [data-slot="agent-cli"]{--cli-ok:var(--brand-3);--cli-err:var(--destructive);--cli-warn:var(--primary);--cli-add:var(--brand-3);--cli-del:var(--destructive);--cli-add-bg:color-mix(in oklab,var(--brand-3) 16%,transparent);--cli-del-bg:color-mix(in oklab,var(--destructive) 16%,transparent)}
[data-slot="agent-cli"][data-preset="claude-like"]{--cli-bg:var(--background);--cli-fg:var(--primary);--cli-say:var(--primary);--cli-muted:var(--muted-foreground);--cli-dim:var(--border);--cli-border:var(--primary);--cli-head:var(--background);--cli-accent:var(--primary);--cli-frame:var(--primary);--cli-arg:var(--brand-3);--cli-user:var(--background);--cli-user-fg:var(--foreground);--cli-panel:var(--background);--cli-input-border:var(--border);--cli-ask:var(--primary);--cli-menu:var(--primary);--cli-radius:8px;--cli-input-radius:0px;--cli-ok:var(--brand-3);--cli-err:var(--destructive);--cli-warn:var(--primary);--cli-add:var(--brand-3);--cli-del:var(--destructive);--cli-add-bg:color-mix(in srgb, var(--brand-3) 12%, transparent);--cli-del-bg:color-mix(in srgb, var(--destructive) 11%, transparent);--cli-sel:color-mix(in srgb, var(--primary) 10%, transparent)}
.dark [data-slot="agent-cli"][data-preset="claude-like"]{--cli-bg:var(--foreground);--cli-fg:var(--primary);--cli-say:var(--primary);--cli-muted:var(--muted-foreground);--cli-dim:var(--primary);--cli-border:var(--foreground);--cli-head:var(--foreground);--cli-accent:var(--destructive);--cli-frame:var(--destructive);--cli-arg:var(--primary);--cli-user:var(--foreground);--cli-user-fg:var(--background);--cli-panel:var(--foreground);--cli-input-border:var(--muted-foreground);--cli-ask:var(--destructive);--cli-menu:var(--primary);--cli-ok:var(--brand-3);--cli-err:var(--destructive);--cli-warn:var(--primary);--cli-add:var(--brand-3);--cli-del:var(--destructive);--cli-add-bg:color-mix(in srgb, var(--brand-3) 10%, transparent);--cli-del-bg:color-mix(in srgb, var(--destructive) 12%, transparent);--cli-sel:color-mix(in srgb, var(--destructive) 12%, transparent)}
[data-slot="agent-cli"][data-preset="codex-like"]{--cli-cmd:var(--primary);--cli-op:var(--brand-3);--cli-bg:var(--background);--cli-fg:var(--foreground);--cli-say:var(--foreground);--cli-muted:var(--muted-foreground);--cli-dim:var(--border);--cli-border:var(--border);--cli-head:var(--background);--cli-accent:var(--brand-3);--cli-frame:var(--border);--cli-arg:var(--brand-3);--cli-user:transparent;--cli-user-fg:var(--foreground);--cli-panel:var(--background);--cli-input-border:transparent;--cli-input-bg:var(--background);--cli-ask:var(--brand-3);--cli-menu:var(--foreground);--cli-model:var(--primary);--cli-cwd:var(--brand-3);--cli-radius:6px;--cli-input-radius:0px;--cli-ok:var(--brand-3);--cli-err:var(--destructive);--cli-warn:var(--primary);--cli-add:var(--brand-3);--cli-del:var(--destructive);--cli-hunk:var(--primary);--cli-sel:transparent}
.dark [data-slot="agent-cli"][data-preset="codex-like"]{--cli-cmd:var(--primary);--cli-op:var(--brand-3);--cli-bg:var(--foreground);--cli-fg:var(--background);--cli-say:var(--border);--cli-muted:var(--muted-foreground);--cli-dim:var(--muted-foreground);--cli-border:var(--foreground);--cli-head:var(--foreground);--cli-accent:var(--brand-3);--cli-frame:var(--foreground);--cli-arg:var(--brand-3);--cli-user-fg:var(--background);--cli-panel:var(--foreground);--cli-input-bg:var(--foreground);--cli-ask:var(--primary);--cli-menu:var(--background);--cli-model:var(--primary);--cli-cwd:var(--brand-3);--cli-ok:var(--brand-3);--cli-err:var(--destructive);--cli-warn:var(--primary);--cli-add:var(--brand-3);--cli-del:var(--destructive);--cli-hunk:var(--primary)}
[data-slot="agent-cli"][data-preset="grok-like"]{--cli-bg:var(--background);--cli-fg:var(--foreground);--cli-say:var(--foreground);--cli-muted:var(--muted-foreground);--cli-dim:var(--border);--cli-border:var(--background);--cli-head:var(--background);--cli-accent:var(--foreground);--cli-frame:var(--border);--cli-arg:var(--primary);--cli-user:transparent;--cli-user-fg:var(--foreground);--cli-panel:var(--background);--cli-input-border:var(--muted-foreground);--cli-input-bg:var(--background);--cli-ask:var(--border);--cli-menu:var(--foreground);--cli-radius:4px;--cli-input-radius:2px;--cli-dot:0px;--cli-ok:var(--brand-3);--cli-err:var(--destructive);--cli-warn:var(--primary);--cli-add:var(--brand-3);--cli-del:var(--destructive);--cli-sel:transparent;--cli-news:var(--primary);--cli-mark-a:var(--muted-foreground);--cli-mark-b:var(--border)}
.dark [data-slot="agent-cli"][data-preset="grok-like"]{--cli-bg:var(--foreground);--cli-fg:var(--background);--cli-say:var(--border);--cli-muted:var(--muted-foreground);--cli-dim:var(--muted-foreground);--cli-border:var(--foreground);--cli-head:var(--foreground);--cli-accent:var(--background);--cli-frame:var(--muted-foreground);--cli-arg:var(--primary);--cli-user-fg:var(--background);--cli-panel:var(--foreground);--cli-input-border:var(--muted-foreground);--cli-input-bg:var(--foreground);--cli-ask:var(--muted-foreground);--cli-menu:var(--background);--cli-ok:var(--brand-3);--cli-err:var(--destructive);--cli-warn:var(--primary);--cli-add:var(--brand-3);--cli-del:var(--destructive);--cli-news:var(--primary);--cli-mark-a:var(--muted-foreground);--cli-mark-b:var(--border)}
[data-slot="agent-cli"][data-preset="opencode-like"]{--cli-bg:var(--background);--cli-fg:var(--foreground);--cli-say:var(--foreground);--cli-muted:var(--muted-foreground);--cli-dim:var(--border);--cli-border:var(--border);--cli-head:var(--background);--cli-accent:var(--primary);--cli-frame:var(--border);--cli-arg:var(--brand-3);--cli-user:var(--background);--cli-user-fg:var(--foreground);--cli-panel:var(--background);--cli-input-border:var(--primary);--cli-input-bg:var(--background);--cli-ask:var(--primary);--cli-menu:var(--primary);--cli-model:var(--muted-foreground);--cli-cwd:var(--muted-foreground);--cli-radius:4px;--cli-input-radius:0px;--cli-dot:0px;--cli-ok:var(--brand-3);--cli-err:var(--destructive);--cli-warn:var(--primary);--cli-add:var(--brand-3);--cli-del:var(--destructive);--cli-add-bg:var(--brand-3);--cli-del-bg:var(--destructive);--cli-hunk:var(--muted-foreground);--cli-sel:var(--background);--cli-badge-fg:var(--background)}
.dark [data-slot="agent-cli"][data-preset="opencode-like"]{--cli-bg:var(--foreground);--cli-fg:var(--background);--cli-say:var(--background);--cli-muted:var(--muted-foreground);--cli-dim:var(--muted-foreground);--cli-border:var(--foreground);--cli-head:var(--foreground);--cli-accent:var(--primary);--cli-frame:var(--muted-foreground);--cli-arg:var(--brand-3);--cli-user:var(--foreground);--cli-user-fg:var(--background);--cli-panel:var(--foreground);--cli-input-border:var(--primary);--cli-input-bg:var(--foreground);--cli-ask:var(--primary);--cli-menu:var(--primary);--cli-model:var(--muted-foreground);--cli-cwd:var(--muted-foreground);--cli-ok:var(--brand-3);--cli-err:var(--destructive);--cli-warn:var(--primary);--cli-add:var(--brand-3);--cli-del:var(--destructive);--cli-add-bg:var(--primary);--cli-del-bg:var(--brand-2);--cli-hunk:var(--muted-foreground);--cli-sel:var(--foreground);--cli-badge-fg:var(--foreground)}
[data-slot="agent-cli"][data-preset="antigravity-like"]{--cli-bg:var(--background);--cli-fg:var(--foreground);--cli-say:var(--foreground);--cli-muted:var(--muted-foreground);--cli-dim:var(--muted-foreground);--cli-border:var(--primary);--cli-head:var(--background);--cli-accent:var(--primary);--cli-frame:var(--primary);--cli-arg:var(--muted-foreground);--cli-user:transparent;--cli-user-fg:var(--primary);--cli-panel:var(--background);--cli-input-border:var(--muted-foreground);--cli-input-bg:transparent;--cli-ask:var(--primary);--cli-menu:var(--primary);--cli-model:var(--muted-foreground);--cli-cwd:var(--muted-foreground);--cli-verb:var(--primary);--cli-prompt:var(--primary);--cli-news:var(--primary);--cli-radius:6px;--cli-input-radius:0px;--cli-dot:9999px;--cli-ok:var(--brand-3);--cli-err:var(--destructive);--cli-warn:var(--primary);--cli-add:var(--brand-3);--cli-del:var(--destructive);--cli-add-bg:var(--brand-3);--cli-del-bg:var(--destructive);--cli-hunk:var(--muted-foreground);--cli-sel:transparent}
.dark [data-slot="agent-cli"][data-preset="antigravity-like"]{--cli-bg:var(--foreground);--cli-fg:var(--border);--cli-say:var(--border);--cli-muted:var(--muted-foreground);--cli-dim:var(--muted-foreground);--cli-border:var(--foreground);--cli-head:var(--foreground);--cli-accent:var(--primary);--cli-frame:var(--foreground);--cli-arg:var(--border);--cli-user-fg:var(--primary);--cli-panel:var(--foreground);--cli-input-border:var(--muted-foreground);--cli-ask:var(--primary);--cli-menu:var(--primary);--cli-model:var(--muted-foreground);--cli-cwd:var(--muted-foreground);--cli-verb:var(--primary);--cli-prompt:var(--primary);--cli-news:var(--primary);--cli-ok:var(--brand-3);--cli-err:var(--destructive);--cli-warn:var(--primary);--cli-add:var(--brand-3);--cli-del:var(--destructive);--cli-add-bg:color-mix(in srgb, var(--brand-3) 45%, transparent);--cli-del-bg:color-mix(in srgb, var(--destructive) 40%, transparent);--cli-hunk:var(--muted-foreground)}
[data-slot="agent-cli"][data-preset="hermes-like"]{--cli-bg:var(--background);--cli-fg:var(--primary);--cli-say:var(--primary);--cli-muted:var(--primary);--cli-dim:var(--primary);--cli-border:var(--primary);--cli-head:var(--background);--cli-accent:var(--primary);--cli-frame:var(--primary);--cli-arg:var(--primary);--cli-user:transparent;--cli-user-fg:var(--primary);--cli-panel:var(--primary);--cli-input-border:var(--primary);--cli-input-bg:transparent;--cli-ask:var(--primary);--cli-menu:var(--primary);--cli-model:var(--primary);--cli-cwd:var(--primary);--cli-prompt:var(--primary);--cli-radius:6px;--cli-input-radius:0px;--cli-dot:9999px;--cli-ok:var(--brand-3);--cli-err:var(--destructive);--cli-warn:var(--primary);--cli-add:var(--brand-3);--cli-del:var(--destructive);--cli-add-bg:var(--brand-3);--cli-del-bg:var(--destructive);--cli-hunk:var(--primary);--cli-sel:var(--primary)}
.dark [data-slot="agent-cli"][data-preset="hermes-like"]{--cli-bg:var(--foreground);--cli-fg:var(--primary);--cli-say:var(--primary);--cli-muted:var(--primary);--cli-dim:var(--primary);--cli-border:var(--foreground);--cli-head:var(--foreground);--cli-accent:var(--primary);--cli-frame:var(--primary);--cli-arg:var(--primary);--cli-user-fg:var(--primary);--cli-panel:var(--primary);--cli-input-border:var(--muted-foreground);--cli-ask:var(--primary);--cli-menu:var(--primary);--cli-model:var(--primary);--cli-cwd:var(--primary);--cli-prompt:var(--primary);--cli-ok:var(--brand-3);--cli-err:var(--destructive);--cli-warn:var(--primary);--cli-add:var(--brand-3);--cli-del:var(--destructive);--cli-add-bg:color-mix(in srgb, var(--brand-3) 14%, transparent);--cli-del-bg:color-mix(in srgb, var(--destructive) 14%, transparent);--cli-hunk:var(--primary);--cli-sel:var(--primary)}
[data-slot="agent-cli"][data-preset="pi-like"]{--cli-bg:var(--background);--cli-fg:var(--foreground);--cli-say:var(--foreground);--cli-muted:var(--muted-foreground);--cli-dim:var(--muted-foreground);--cli-border:var(--background);--cli-head:var(--background);--cli-accent:var(--brand-2);--cli-frame:var(--brand-3);--cli-arg:var(--brand-2);--cli-user:var(--primary);--cli-user-fg:var(--foreground);--cli-panel:var(--background);--cli-input-border:var(--border);--cli-input-bg:transparent;--cli-ask:var(--primary);--cli-menu:var(--brand-2);--cli-model:var(--muted-foreground);--cli-cwd:var(--muted-foreground);--cli-radius:6px;--cli-input-radius:0px;--cli-dot:9999px;--cli-ok:var(--brand-3);--cli-err:var(--destructive);--cli-warn:var(--primary);--cli-add:var(--brand-3);--cli-del:var(--destructive);--cli-hunk:var(--muted-foreground);--cli-sel:var(--primary);--cli-tool-run:var(--background);--cli-tool-ok:var(--brand-3);--cli-tool-err:var(--destructive)}
.dark [data-slot="agent-cli"][data-preset="pi-like"]{--cli-bg:var(--primary);--cli-fg:var(--background);--cli-say:var(--background);--cli-muted:var(--border);--cli-dim:var(--muted-foreground);--cli-border:var(--foreground);--cli-head:var(--primary);--cli-accent:var(--brand-2);--cli-frame:var(--brand-3);--cli-arg:var(--brand-2);--cli-user:var(--primary);--cli-user-fg:var(--background);--cli-panel:var(--foreground);--cli-input-border:var(--muted-foreground);--cli-ask:var(--primary);--cli-menu:var(--brand-2);--cli-model:var(--border);--cli-cwd:var(--border);--cli-ok:var(--brand-3);--cli-err:var(--destructive);--cli-warn:var(--primary);--cli-add:var(--brand-3);--cli-del:var(--destructive);--cli-hunk:var(--border);--cli-sel:var(--primary);--cli-tool-run:var(--foreground);--cli-tool-ok:var(--brand-3);--cli-tool-err:var(--destructive)}
[data-slot="agent-cli"]{--cli-mark-a:var(--cli-dim);--cli-mark-b:var(--cli-muted)}
[data-slot="agent-cli"] [data-cli-shimmer]{--cli-shimmer-period:2.8s}
@keyframes kn-cli-shimmer{to{transform:translate(218.4px,86.4px)}}
@media (prefers-reduced-motion:no-preference){[data-slot="agent-cli"] [data-cli-shimmer]{animation:kn-cli-shimmer var(--cli-shimmer-period) linear infinite}}
`;
