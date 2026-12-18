// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { LessonPlayer, type Course } from "../lesson-player";
import type { QuizKey, QuizQuestion } from "../lms-core";
import { Quiz } from "../quiz";
import { ScormPlayer } from "../scorm-player";

const AXE = { rules: { region: { enabled: false } } };
const violations = async (el: Element) => (await axe(el, AXE)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const QS: QuizQuestion[] = [
  { id: "q1", kind: "single", prompt: "Sur quel lac ?", choices: [{ id: "a", label: "Ahémé" }, { id: "b", label: "Nokoué" }], hint: "Au nord de Cotonou." },
  { id: "q2", kind: "text", prompt: "Quelle embarcation ?" },
];
const KEY: Record<string, QuizKey> = { q1: { correct: ["b"], explanation: "SECRET-EXPLICATION" }, q2: { correct: ["pirogue"] } };

describe("Quiz", () => {
  it("never puts the right answer in the page before the answer is checked", async () => {
    const user = userEvent.setup();
    const { container } = render(<Quiz questions={QS} answerKey={KEY} />);
    const before = container.innerHTML;
    expect(before).not.toContain("SECRET-EXPLICATION");
    expect(before).not.toMatch(/correct|bonne réponse/i);
    // Both choices are drawn alike before checking.
    const labels = [...container.querySelectorAll("label")];
    expect(labels[0].className).toBe(labels[1].className);
    await user.click(screen.getByRole("radio", { name: "Ahémé" }));
    expect(container.innerHTML).not.toContain("SECRET-EXPLICATION");
    await user.click(screen.getByRole("button", { name: "Valider" }));
    expect(screen.getByText("SECRET-EXPLICATION")).toBeTruthy();
    expect(screen.getAllByText("Ce n'est pas ça").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Bonne réponse").length).toBeGreaterThan(0);
    expect(await violations(container)).toEqual([]);
  });

  it("grades through the callback and reports the result", async () => {
    const user = userEvent.setup();
    const grade = vi.fn(async (id: string, answer: string[]) => ({ correct: id === "q1" ? answer[0] === "b" : answer[0].toLowerCase() === "pirogue", correctIds: id === "q1" ? ["b"] : ["pirogue"] }));
    const onComplete = vi.fn();
    render(<Quiz questions={QS} grade={grade} feedback="end" passMark={100} onComplete={onComplete} attempts={2} />);
    await user.click(screen.getByRole("radio", { name: "Nokoué" }));
    await user.click(screen.getByRole("button", { name: /Question suivante/ }));
    expect(grade).not.toHaveBeenCalled();
    await user.type(screen.getByRole("textbox", { name: "Ta réponse" }), "Pirogue");
    await user.click(screen.getByRole("button", { name: /Voir le résultat/ }));
    await waitFor(() => expect(onComplete).toHaveBeenCalled());
    expect(grade).toHaveBeenCalledTimes(2);
    expect(onComplete.mock.calls[0][0]).toMatchObject({ percent: 100, passed: true, attempt: 1 });
    expect(screen.getByText("Réussi")).toBeTruthy();
    expect(screen.getByText("1 essai restant")).toBeTruthy();
  });

  it("waits for Start when timed, then counts down", async () => {
    const user = userEvent.setup();
    render(<Quiz questions={QS} answerKey={KEY} timeLimit={90} />);
    expect(screen.queryByText("Sur quel lac ?")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Commencer" }));
    expect(screen.getByRole("timer").getAttribute("aria-label")).toMatch(/1:30|1:29/);
  });
});

const COURSE: Course = {
  title: "Découvrir Ganvié",
  modules: [
    {
      id: "m",
      title: "La cité",
      lessons: [
        { id: "l1", kind: "text", title: "Lire", minTime: 2, body: <p>Texte de la leçon.</p> },
        { id: "l2", kind: "quiz", title: "Quiz", quiz: { questions: QS.slice(0, 1), answerKey: KEY } },
      ],
    },
  ],
};

describe("LessonPlayer", () => {
  it("locks lessons in order, waits for the reading time, and has no axe violations", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onProgress = vi.fn();
    const { container } = render(<LessonPlayer course={COURSE} sequential onProgressChange={onProgress} />);
    expect(screen.getByRole("heading", { name: "Lire" })).toBeTruthy();
    const quizItem = screen.getByRole("button", { name: /Quiz.*Verrouillée/ });
    expect(quizItem.getAttribute("aria-disabled")).toBe("true");
    const wait = screen.getByRole("button", { name: /Encore 0:0\d de lecture/ });
    expect((wait as HTMLButtonElement).disabled).toBe(true);
    await act(async () => {
      vi.advanceTimersByTime(2500);
    });
    await user.click(screen.getByRole("button", { name: "Marquer comme terminée" }));
    expect(onProgress).toHaveBeenLastCalledWith({ l1: "done" });
    await user.click(screen.getByRole("button", { name: /Suivante/ }));
    expect(screen.getByRole("heading", { name: "Quiz" })).toBeTruthy();
    vi.useRealTimers();
    expect(await violations(container)).toEqual([]);
  });
});

describe("ScormPlayer", () => {
  it("sandboxes the package, injects the runtime, and saves only what its own frame reports on its channel", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("<html><head><title>m</title></head><body>module</body></html>", { status: 200 }));
    const onCommit = vi.fn();
    const onStatus = vi.fn();
    const { container } = render(<ScormPlayer title="Module" src="/scorm/a/index.html" learner={{ id: "l", name: "Awa" }} onCommit={onCommit} onStatusChange={onStatus} />);
    const frame = await waitFor(() => {
      const f = container.querySelector("iframe");
      if (!f) throw new Error("no frame yet");
      return f;
    });
    expect(frame.getAttribute("sandbox")).toBe("allow-scripts allow-forms");
    expect(frame.getAttribute("sandbox")).not.toContain("same-origin");
    const srcdoc = frame.getAttribute("srcdoc")!;
    expect(srcdoc).toContain("API_1484_11");
    expect(srcdoc).toContain('<base href="http://localhost:3000/scorm/a/">');
    const channel = srcdoc.match(/var C="([^"]+)"/)![1];

    const post = (data: unknown, source: MessageEventSource | null = frame.contentWindow) => act(() => window.dispatchEvent(new MessageEvent("message", { data, source })));
    post({ __dhScorm: channel, m: "Initialize", a: [""] });
    post({ __dhScorm: channel, m: "SetValue", a: ["cmi.completion_status", "completed"] });
    post({ __dhScorm: "forged", m: "SetValue", a: ["cmi.success_status", "passed"] });
    post({ __dhScorm: channel, m: "SetValue", a: ["cmi.success_status", "passed"] }, window);
    post({ __dhScorm: channel, m: "Commit", a: [""] });
    expect(onCommit).toHaveBeenCalledTimes(1);
    const [sco, data] = onCommit.mock.calls[0];
    expect(sco).toBe("main");
    expect(data).toMatchObject({ "cmi.learner_name": "Awa", "cmi.completion_status": "completed" });
    expect(data["cmi.success_status"]).toBeUndefined();
    expect(onStatus).toHaveBeenLastCalledWith("main", expect.objectContaining({ completion: "completed", success: "unknown" }));
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });
});
