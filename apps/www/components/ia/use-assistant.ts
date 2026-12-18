"use client";

import * as React from "react";
import { applyStreamEvent, uid, type Attachment, type ChatMessage } from "@/registry/dahomey/ui/ai/ai-core";
import type { ComposerMessage } from "@/registry/dahomey/ui/ai/ai-composer";
import { playScript, scriptFor } from "./mock";

/** A conversation with the demo assistant: send, stop, regenerate, rate. */
export function useDemoAssistant(initial: ChatMessage[] = []) {
  const [messages, setMessages] = React.useState<ChatMessage[]>(initial);
  const [busy, setBusy] = React.useState(false);
  const run = React.useRef<AbortController | null>(null);
  React.useEffect(() => () => run.current?.abort(), []);

  const answer = React.useCallback(async (question: string, command: string | undefined, model: string | undefined) => {
    run.current?.abort();
    const controller = new AbortController();
    run.current = controller;
    const id = uid("a");
    setMessages((list) => [...list, { id, role: "assistant", content: "", createdAt: Date.now(), status: "thinking", model }]);
    setBusy(true);
    await playScript(
      scriptFor(question, command),
      (event) =>
        setMessages((list) => list.map((m) => (m.id === id ? applyStreamEvent(m, event) : m))),
      controller.signal,
    );
    if (controller.signal.aborted) setMessages((list) => list.map((m) => (m.id === id && m.status !== "done" ? { ...m, status: "stopped" } : m)));
    if (run.current === controller) {
      run.current = null;
      setBusy(false);
    }
  }, []);

  const send = React.useCallback(
    ({ text, files, command, model }: ComposerMessage) => {
      const attachments: Attachment[] = files.map((f) => ({ id: uid("f"), name: f.name, size: f.size, type: f.type || "application/octet-stream" }));
      setMessages((list) => [...list, { id: uid("u"), role: "user", content: text, createdAt: Date.now(), attachments, command: command?.name }]);
      void answer(text, command?.name, model);
    },
    [answer],
  );

  const stop = React.useCallback(() => {
    run.current?.abort();
    run.current = null;
    setBusy(false);
  }, []);

  const retry = React.useCallback(
    (id: string) => {
      const at = messages.findIndex((m) => m.id === id);
      const question = [...messages.slice(0, at)].reverse().find((m) => m.role === "user");
      setMessages((list) => list.filter((m) => m.id !== id));
      void answer(question?.content ?? "", question?.command, undefined);
    },
    [messages, answer],
  );

  const feedback = React.useCallback((id: string, value: "up" | "down" | null) => setMessages((list) => list.map((m) => (m.id === id ? { ...m, feedback: value } : m))), []);

  const reset = React.useCallback(() => {
    stop();
    setMessages([]);
  }, [stop]);

  return { messages, setMessages, busy, send, stop, retry, feedback, reset };
}
