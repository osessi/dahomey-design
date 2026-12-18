import { describe, expect, it } from "vitest";
import {
  applyStreamEvent,
  createStreamParser,
  filterCommands,
  formatBytes,
  formatClock,
  isSendKey,
  moveActive,
  readStream,
  removeSlash,
  slashQuery,
  type ChatMessage,
  type SlashCommand,
  type StreamEvent,
} from "../ai-core";
import { bandLevels, levelFromBytes } from "../audio";
import { encodeWav, joinSamples, peaks, samplesDurationMs, trimToDuration } from "../wav-encoder";

describe("wav encoder", () => {
  const ascii = (view: DataView, at: number, n: number) => String.fromCharCode(...Array.from({ length: n }, (_, i) => view.getUint8(at + i)));

  it("writes a 44-byte RIFF/WAVE PCM mono 16-bit header", () => {
    const buffer = encodeWav(new Float32Array(100), 48_000);
    const view = new DataView(buffer);
    expect(buffer.byteLength).toBe(44 + 200);
    expect(ascii(view, 0, 4)).toBe("RIFF");
    expect(view.getUint32(4, true)).toBe(36 + 200);
    expect(ascii(view, 8, 4)).toBe("WAVE");
    expect(ascii(view, 12, 4)).toBe("fmt ");
    expect(view.getUint32(16, true)).toBe(16);
    expect(view.getUint16(20, true)).toBe(1);
    expect(view.getUint16(22, true)).toBe(1);
    expect(view.getUint32(24, true)).toBe(48_000);
    expect(view.getUint32(28, true)).toBe(96_000);
    expect(view.getUint16(32, true)).toBe(2);
    expect(view.getUint16(34, true)).toBe(16);
    expect(ascii(view, 36, 4)).toBe("data");
    expect(view.getUint32(40, true)).toBe(200);
  });

  it("clamps and scales samples to signed 16-bit", () => {
    const view = new DataView(encodeWav(Float32Array.from([0, 1, -1, 2, -2, 0.5]), 8000));
    const at = (i: number) => view.getInt16(44 + i * 2, true);
    expect([at(0), at(1), at(2), at(3), at(4)]).toEqual([0, 32767, -32768, 32767, -32768]);
    expect(at(5)).toBe(16383);
  });

  it("joins chunks, measures and trims durations", () => {
    const joined = joinSamples([Float32Array.from([1, 2]), Float32Array.from([3])]);
    expect(Array.from(joined)).toEqual([1, 2, 3]);
    expect(samplesDurationMs(44_100, 44_100)).toBe(1000);
    expect(samplesDurationMs(10, 0)).toBe(0);
    expect(trimToDuration(new Float32Array(48_000), 48_000, 500).length).toBe(24_000);
    expect(trimToDuration(new Float32Array(10), 48_000, 500).length).toBe(10);
  });

  it("draws a normalised peak outline", () => {
    expect(peaks(Float32Array.from([0, 0.25, -0.5, 0.1]), 2)).toEqual([0.5, 1]);
    expect(peaks(new Float32Array(0), 3)).toEqual([0, 0, 0]);
  });
});

describe("audio levels", () => {
  it("reads silence as 0 and a loud signal as 1", () => {
    expect(levelFromBytes(new Uint8Array(64).fill(128))).toBe(0);
    expect(levelFromBytes(Uint8Array.from({ length: 64 }, (_, i) => (i % 2 ? 255 : 0)))).toBe(1);
  });

  it("spreads frequency bins over log bands", () => {
    const freq = new Uint8Array(512).fill(0);
    freq[10] = 255; // ~470 Hz at 48 kHz
    const bars = bandLevels(freq, 8, 48_000);
    expect(bars).toHaveLength(8);
    expect(bars.filter((b) => b > 0)).toHaveLength(1);
  });
});

describe("slash commands", () => {
  const COMMANDS: SlashCommand[] = [
    { name: "resume", label: "Résumer", keywords: ["synthèse"] },
    { name: "traduire", label: "Traduire", keywords: ["langue", "fon"] },
    { name: "code", label: "Écrire du code" },
    { name: "recherche", label: "Rechercher sur le web" },
  ];

  it("finds the slash before the caret, at the start or after a space", () => {
    expect(slashQuery("/res", 4)).toEqual({ query: "res", start: 0, end: 4 });
    expect(slashQuery("Peux-tu /tra", 12)).toEqual({ query: "tra", start: 8, end: 12 });
    expect(slashQuery("/", 1)).toEqual({ query: "", start: 0, end: 1 });
    expect(slashQuery("http://site", 11)).toBeNull();
    expect(slashQuery("/res suite", 10)).toBeNull();
  });

  it("ranks name prefixes first, then labels, keywords, then letters in order", () => {
    expect(filterCommands(COMMANDS, "re").map((c) => c.name)).toEqual(["resume", "recherche"]);
    expect(filterCommands(COMMANDS, "ecr").map((c) => c.name)).toEqual(["code"]);
    expect(filterCommands(COMMANDS, "fon").map((c) => c.name)).toEqual(["traduire"]);
    expect(filterCommands(COMMANDS, "synthese").map((c) => c.name)).toEqual(["resume"]);
    expect(filterCommands(COMMANDS, "rsm").map((c) => c.name)).toEqual(["resume"]);
    expect(filterCommands(COMMANDS, "")).toHaveLength(4);
    expect(filterCommands(COMMANDS, "zzz")).toEqual([]);
  });

  it("moves the highlight with wrap-around", () => {
    expect(moveActive(-1, 1, 3)).toBe(0);
    expect(moveActive(-1, -1, 3)).toBe(2);
    expect(moveActive(2, 1, 3)).toBe(0);
    expect(moveActive(0, -1, 3)).toBe(2);
    expect(moveActive(0, 1, 0)).toBe(-1);
  });

  it("takes the typed command out of the text", () => {
    expect(removeSlash("/res ma note", { start: 0, end: 4 })).toEqual({ text: "ma note", caret: 0 });
    expect(removeSlash("Dis /tra", { start: 4, end: 8 })).toEqual({ text: "Dis ", caret: 4 });
  });
});

describe("keyboard", () => {
  it("sends on Enter, not Shift+Enter nor during composition", () => {
    expect(isSendKey({ key: "Enter" })).toBe(true);
    expect(isSendKey({ key: "Enter", shiftKey: true })).toBe(false);
    expect(isSendKey({ key: "Enter", isComposing: true })).toBe(false);
    expect(isSendKey({ key: "a" })).toBe(false);
    expect(isSendKey({ key: "Enter" }, "mod-enter")).toBe(false);
    expect(isSendKey({ key: "Enter", metaKey: true }, "mod-enter")).toBe(true);
  });

  it("formats clocks and sizes", () => {
    expect(formatClock(0)).toBe("0:00");
    expect(formatClock(65_400)).toBe("1:05");
    expect(formatBytes(512)).toBe("512 o");
    expect(formatBytes(3.4 * 1024 * 1024)).toMatch(/^3,4\s?Mo$/);
  });
});

describe("stream parsing", () => {
  it("reads SSE and NDJSON lines split anywhere across chunks", () => {
    const parser = createStreamParser();
    const events = [
      ...parser.push('data: {"type":"thinking","label":"Réflexion"}\n\n: keep-alive\nda'),
      ...parser.push('ta: {"type":"text","delta":"Bon"}\n{"type":"text","de'),
      ...parser.push('lta":"jour"}\nevent: message\ndata: [DONE]\n'),
      ...parser.flush(),
    ];
    expect(events).toEqual([
      { type: "thinking", label: "Réflexion" },
      { type: "text", delta: "Bon" },
      { type: "text", delta: "jour" },
      { type: "done" },
    ]);
  });

  it("skips malformed lines and unknown events instead of throwing", () => {
    const parser = createStreamParser();
    const events = parser.push('data: {oops\n{"type":"mystery"}\n{"type":"text"}\n{"type":"text","delta":"ok"}');
    expect(events).toEqual([]);
    expect(parser.flush()).toEqual([{ type: "text", delta: "ok" }]);
    expect(parser.skipped).toBe(3);
  });

  it("builds the assistant message from events", () => {
    const events: StreamEvent[] = [
      { type: "thinking", label: "Réflexion" },
      { type: "thinking", label: "Recherche" },
      { type: "tool-start", id: "t1", name: "search", title: "Recherche" },
      { type: "citation", citation: { index: 2, title: "B", url: "https://b.org" } },
      { type: "citation", citation: { index: 1, title: "A", url: "https://a.org" } },
      { type: "tool-end", id: "t1", result: "2 sources" },
      { type: "text", delta: "Voici" },
      { type: "text", delta: " la réponse [1]." },
      { type: "tool-start", id: "t2", name: "calc" },
      { type: "done" },
    ];
    let m: ChatMessage = { id: "a", role: "assistant", content: "", createdAt: 0 };
    const seen: (string | undefined)[] = [];
    for (const e of events) {
      m = applyStreamEvent(m, e, 1000);
      seen.push(m.status);
    }
    expect(seen.slice(0, 2)).toEqual(["thinking", "thinking"]);
    expect(seen[6]).toBe("streaming");
    expect(m.status).toBe("done");
    expect(m.content).toBe("Voici la réponse [1].");
    expect(m.thinking).toEqual(["Réflexion", "Recherche"]);
    expect(m.citations?.map((c) => c.index)).toEqual([1, 2]);
    expect(m.tools?.map((t) => [t.id, t.status, t.result])).toEqual([
      ["t1", "done", "2 sources"],
      ["t2", "done", undefined],
    ]);
  });

  it("marks running tools as failed on an error", () => {
    let m: ChatMessage = { id: "a", role: "assistant", content: "", createdAt: 0 };
    m = applyStreamEvent(m, { type: "tool-start", id: "t", name: "x" });
    m = applyStreamEvent(m, { type: "error", message: "Délai dépassé" });
    expect(m.status).toBe("error");
    expect(m.error).toBe("Délai dépassé");
    expect(m.tools?.[0].status).toBe("error");
  });

  it("reads a byte stream end to end", async () => {
    const enc = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(enc.encode('{"type":"text","delta":"é'));
        c.enqueue(enc.encode('t"}\n{"type":"done"}'));
        c.close();
      },
    });
    const out: StreamEvent[] = [];
    for await (const e of readStream(body)) out.push(e);
    expect(out).toEqual([{ type: "text", delta: "ét" }, { type: "done" }]);
  });
});
