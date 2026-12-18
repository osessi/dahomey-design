"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Questions fréquentes as a conversation: the visitor picks a question, it goes up as their
 * message, the assistant « types » for a beat and the answer writes itself in word by word. The
 * picked question leaves the suggestions; when all are asked, a way to write to a person. The
 * thread is a log (aria-live) so each answer is read once it is complete; under
 * prefers-reduced-motion answers appear at once.
 */

export type FaqItem = { question: string; answer: string };

export type FaqChatProps = {
  items: FaqItem[];
  /** The assistant's name in the header. */
  name?: string;
  /** Line under the name. */
  status?: string;
  greeting?: string;
  /** The assistant's picture: a logo, a bot avatar. Default, the Dahomey diamond. */
  avatar?: ReactNode;
  /** Shown once every question was asked. */
  contact?: { label: string; href?: string; onClick?: () => void };
  className?: string;
};

type Message = { id: number; role: "visitor" | "assistant"; text: string; done: boolean };

const TYPING_MS = 700;
const WORD_MS = 28;

function Mark({ avatar }: { avatar?: ReactNode }) {
  return (
    <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-md bg-primary text-primary-foreground">
      {avatar ?? <span className="size-2 rotate-45 bg-current" />}
    </span>
  );
}

function Bubble({ message, avatar }: { message: Message; avatar?: ReactNode }) {
  const mine = message.role === "visitor";
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 34 }}
      className={cn("flex items-end gap-2", mine ? "justify-end" : "justify-start")}
    >
      {mine ? null : <Mark avatar={avatar} />}
      <div className={cn("max-w-[84%] rounded-xl px-3.5 py-2.5 text-[14px] leading-relaxed", mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-[var(--surface-2,var(--muted))] text-foreground")}>
        {message.text}
        {!message.done ? <span aria-hidden="true" className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] bg-current opacity-60 motion-safe:animate-pulse" /> : null}
      </div>
    </motion.div>
  );
}

export function FaqChat({ items, name = "Assistant", status = "Choisissez une question, la réponse suit aussitôt.", greeting = "Bonjour. Choisissez une question ci-dessous, je vous réponds tout de suite.", avatar, contact, className }: FaqChatProps) {
  const reduced = useReducedMotion() ?? false;
  const [messages, setMessages] = useState<Message[]>([]);
  const [left, setLeft] = useState<number[]>(() => items.map((_, i) => i));
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");
  const body = useRef<HTMLDivElement>(null);
  const seq = useRef(0);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  useEffect(() => {
    body.current?.scrollTo?.({ top: body.current.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }, [messages, busy, reduced]);

  function later(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms));
  }

  function ask(i: number) {
    if (busy) return;
    const { question, answer } = items[i];
    setLeft((l) => l.filter((x) => x !== i));
    setMessages((m) => [...m, { id: ++seq.current, role: "visitor", text: question, done: true }]);
    setBusy(true);
    const id = ++seq.current;
    if (reduced) {
      setMessages((m) => [...m, { id, role: "assistant", text: answer, done: true }]);
      setSaid(answer);
      setBusy(false);
      return;
    }
    later(() => {
      const words = answer.split(" ");
      setMessages((m) => [...m, { id, role: "assistant", text: words[0], done: words.length === 1 }]);
      words.slice(1).forEach((_, w) =>
        later(
          () => {
            const last = w + 2 === words.length;
            setMessages((m) => m.map((x) => (x.id === id ? { ...x, text: words.slice(0, w + 2).join(" "), done: last } : x)));
            if (last) {
              setSaid(answer);
              setBusy(false);
            }
          },
          (w + 1) * WORD_MS,
        ),
      );
      if (words.length === 1) {
        setSaid(answer);
        setBusy(false);
      }
    }, TYPING_MS);
  }

  const typing = busy && !messages.some((m) => m.role === "assistant" && !m.done) && messages[messages.length - 1]?.role === "visitor";

  return (
    <div className={cn("flex min-h-0 flex-col overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))]", className)} data-testid="faq-chat">
      <div className="flex items-center gap-3 px-5 py-4">
        <span className="relative">
          <Mark avatar={avatar} />
          <span aria-hidden="true" className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full bg-[var(--brand-3,var(--primary))] ring-2 ring-[var(--surface-1,var(--card))]" />
        </span>
        <div className="min-w-0">
          <p className="text-[14px] font-semibold">{name}</p>
          <p className="truncate text-[12.5px] text-muted-foreground">{status}</p>
        </div>
      </div>

      <div ref={body} role="log" aria-label="Conversation" className="min-h-[220px] flex-1 space-y-3 overflow-y-auto px-5 py-4">
        <Bubble message={{ id: 0, role: "assistant", text: greeting, done: true }} avatar={avatar} />
        {messages.map((m) => (
          <Bubble key={m.id} message={m} avatar={avatar} />
        ))}
        <AnimatePresence>
          {typing ? (
            <motion.div key="typing" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-end gap-2" aria-hidden="true">
              <Mark avatar={avatar} />
              <div className="flex gap-1 rounded-xl rounded-bl-md bg-[var(--surface-2,var(--muted))] px-3.5 py-3.5">
                {[0, 1, 2].map((d) => (
                  <motion.span key={d} className="size-1.5 rounded-full bg-muted-foreground" animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }} transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.15 }} />
                ))}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
        <p className="sr-only" aria-live="polite">
          {said}
        </p>
      </div>

      <div className="bg-[var(--surface-2,var(--muted))] px-4 pt-3 pb-4">
        {left.length > 0 ? (
          <>
            <div className="mb-2.5 flex items-center justify-between">
              <span className="font-mono text-[10.5px] tracking-[0.12em] text-muted-foreground uppercase">Choisissez une question</span>
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {left.length} restante{left.length > 1 ? "s" : ""}
              </span>
            </div>
            <div className="-m-1 flex max-h-[176px] flex-wrap gap-1.5 overflow-y-auto p-1">
              <AnimatePresence mode="popLayout" initial={false}>
                {left.map((i) => (
                  <motion.button
                    layout
                    key={i}
                    type="button"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    onClick={() => ask(i)}
                    disabled={busy}
                    className="rounded-md bg-[var(--surface-1,var(--card))] px-3 py-2 text-left text-[13px] font-medium text-foreground transition-colors hover:bg-[var(--surface-3,var(--muted))] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
                  >
                    {items[i].question}
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-1.5 py-1 text-center">
            <p className="text-[14px] font-medium">Vous avez fait le tour des questions.</p>
            {contact ? (
              contact.href ? (
                <a href={contact.href} className="text-[14px] font-semibold text-primary underline-offset-4 hover:underline">
                  {contact.label}
                </a>
              ) : (
                <button type="button" onClick={contact.onClick} className="text-[14px] font-semibold text-primary underline-offset-4 hover:underline">
                  {contact.label}
                </button>
              )
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
