"use client";

import { Menu } from "@base-ui/react/menu";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import "@/registry/dahomey/lib/silver.css";
import { filterCommands, formatBytes, isSendKey, moveActive, removeSlash, slashQuery, uid, type SendMode, type SlashCommand } from "@/components/dahomey/ai/ai-core";
import { AI_CSS, AiIcon, AiRosette, ICON_BUTTON } from "@/components/dahomey/ai/ai-icons";
import { useVoiceInput, VoiceAnnouncer, VoiceStrip } from "@/components/dahomey/ai/voice-input";

export type ComposerModel = {
  id: string;
  label: string;
  description?: string;
  /** A short tag on the right: « Rapide », « Pro ». */
  tag?: string;
};

export type ComposerFile = { id: string; file: File; preview?: string };

export type ComposerMessage = {
  text: string;
  files: File[];
  command?: SlashCommand;
  model?: string;
};

export type AiComposerProps = {
  /** Called with the message; the composer then empties itself. */
  onSend: (message: ComposerMessage) => void;
  /** An answer is being written: the send button becomes Stop, and the edge turns silver. */
  busy?: boolean;
  /** Stop the answer (button, Esc, ⌘.). */
  onStop?: () => void;
  /** Commands offered after « / ». */
  commands?: SlashCommand[];
  /** Models (or agents) to choose from; the menu shows only with two or more. */
  models?: ComposerModel[];
  model?: string;
  defaultModel?: string;
  onModelChange?: (id: string) => void;
  /** Replaces the model menu: an `AgentPicker`, a mode toggle… */
  picker?: React.ReactNode;
  /** Turns a recording into words; the microphone button shows only with it. */
  onTranscribe?: (audio: Blob, signal: AbortSignal) => Promise<string>;
  /** The microphone stream while dictating, null after: hand it to an `OrbVoice` or a meter. */
  onVoiceStream?: (stream: MediaStream | null) => void;
  /** File types accepted (input `accept`); attachments are off when null. Default any file. */
  accept?: string | null;
  /** Largest file in bytes. Default 20 MB. */
  maxFileSize?: number;
  /** At most this many files. Default 10. */
  maxFiles?: number;
  /** Longest message. Default 8 000 characters. */
  maxLength?: number;
  /** `enter` (Shift+Enter for a new line) or `mod-enter`. */
  sendMode?: SendMode;
  placeholder?: string;
  /** Accessible name of the text box. */
  label?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  className?: string;
};

const SEND_HINT: Record<SendMode, string> = { enter: "⏎ envoyer · ⇧⏎ ligne", "mod-enter": "⌘⏎ envoyer" };

/**
 * Where a person talks to an assistant. The text box grows with the words; files come by
 * the clip or a drop and wait as chips; the microphone dictates with a live waveform; « / »
 * opens the commands (arrows, Enter or Tab, Esc), a picked command waits as a chip; the
 * model menu sits in the toolbar. While an answer is written, Send becomes Stop and the edge
 * turns silver.
 */
export function AiComposer({
  onSend,
  busy = false,
  onStop,
  commands = [],
  models = [],
  model,
  defaultModel,
  onModelChange,
  picker,
  onTranscribe,
  onVoiceStream,
  accept = "",
  maxFileSize = 20 * 1024 * 1024,
  maxFiles = 10,
  maxLength = 8000,
  sendMode = "enter",
  placeholder = "Demande, ou tape / pour les commandes",
  label = "Message",
  autoFocus,
  disabled,
  className,
}: AiComposerProps) {
  const [text, setText] = React.useState("");
  const [files, setFiles] = React.useState<ComposerFile[]>([]);
  const [command, setCommand] = React.useState<SlashCommand | null>(null);
  const [refused, setRefused] = React.useState<string | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const [caret, setCaret] = React.useState(0);
  const [active, setActive] = React.useState(0);
  const [menuClosed, setMenuClosed] = React.useState(false);
  const [innerModel, setInnerModel] = React.useState(defaultModel ?? models[0]?.id);
  const currentModel = model ?? innerModel;
  const box = React.useRef<HTMLTextAreaElement>(null);
  const fileInput = React.useRef<HTMLInputElement>(null);
  const listId = React.useId();
  const hintId = React.useId();
  const reduced = useReducedMotion() ?? false;

  const voice = useVoiceInput({
    onTranscribe,
    onText: (words) => {
      setText((t) => (t.trim() ? `${t.trimEnd()} ${words}` : words));
      requestAnimationFrame(() => {
        const el = box.current;
        el?.focus();
        el?.setSelectionRange(el.value.length, el.value.length);
      });
    },
  });
  const voiceBusy = voice.state.kind !== "idle";
  const voiceStream = voice.stream;
  const streamChanged = React.useRef(onVoiceStream);
  React.useEffect(() => {
    streamChanged.current = onVoiceStream;
  });
  React.useEffect(() => streamChanged.current?.(voiceStream), [voiceStream]);

  // The text box grows with the words, up to 240 px.
  React.useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 240)}px`;
  }, [text, voiceBusy]);

  // Previews of attached images are released with them.
  const previews = React.useRef(new Set<string>());
  React.useEffect(() => {
    const held = previews.current;
    return () => held.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const slash = command ? null : slashQuery(text, caret);
  const matches = slash ? filterCommands(commands, slash.query) : [];
  const menuOpen = Boolean(slash) && !menuClosed && commands.length > 0;
  const highlighted = menuOpen && matches.length ? Math.min(active, matches.length - 1) : -1;

  const take = (list: File[]) => {
    if (accept === null) return;
    const room = maxFiles - files.length;
    const accepted: ComposerFile[] = [];
    const notes: string[] = [];
    for (const file of list) {
      if (file.size > maxFileSize) notes.push(`${file.name} dépasse ${formatBytes(maxFileSize)}.`);
      else if (accepted.length >= room) notes.push(`${maxFiles} fichiers au plus.`);
      else {
        const preview = file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined;
        if (preview) previews.current.add(preview);
        accepted.push({ id: uid("f"), file, preview });
      }
    }
    setFiles((f) => [...f, ...accepted]);
    setRefused(notes.length ? [...new Set(notes)].join(" ") : null);
  };

  const remove = (id: string) =>
    setFiles((list) => {
      const gone = list.find((f) => f.id === id);
      if (gone?.preview) {
        URL.revokeObjectURL(gone.preview);
        previews.current.delete(gone.preview);
      }
      return list.filter((f) => f.id !== id);
    });

  const pick = (c: SlashCommand) => {
    if (!slash) return;
    const next = removeSlash(text, slash);
    setCommand(c);
    setText(next.text);
    setActive(0);
    requestAnimationFrame(() => {
      box.current?.focus();
      box.current?.setSelectionRange(next.caret, next.caret);
      setCaret(next.caret);
    });
  };

  const tooLong = text.length > maxLength;
  const canSend = !disabled && !busy && !voiceBusy && !tooLong && (text.trim().length > 0 || files.length > 0 || Boolean(command));

  const send = () => {
    if (!canSend) return;
    onSend({ text: text.trim(), files: files.map((f) => f.file), command: command ?? undefined, model: currentModel });
    setText("");
    setCommand(null);
    setFiles([]);
    setRefused(null);
    setCaret(0);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (menuOpen && matches.length) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setActive(moveActive(highlighted, e.key === "ArrowDown" ? 1 : -1, matches.length));
        return;
      }
      if ((e.key === "Enter" && !e.shiftKey) || e.key === "Tab") {
        e.preventDefault();
        pick(matches[Math.max(0, highlighted)]);
        return;
      }
    }
    if (e.key === "Escape") {
      if (menuOpen) {
        e.preventDefault();
        setMenuClosed(true);
      } else if (busy && onStop) {
        e.preventDefault();
        onStop();
      }
      return;
    }
    if (e.key === "." && (e.metaKey || e.ctrlKey) && busy && onStop) {
      e.preventDefault();
      onStop();
      return;
    }
    if (e.key === "Backspace" && command && e.currentTarget.selectionStart === 0 && e.currentTarget.selectionEnd === 0) {
      e.preventDefault();
      setCommand(null);
      return;
    }
    if (isSendKey({ key: e.key, shiftKey: e.shiftKey, metaKey: e.metaKey, ctrlKey: e.ctrlKey, altKey: e.altKey, isComposing: e.nativeEvent.isComposing }, sendMode)) {
      e.preventDefault();
      send();
    }
  };

  const syncCaret = (e: React.SyntheticEvent<HTMLTextAreaElement>) => setCaret(e.currentTarget.selectionStart ?? 0);

  return (
    <div data-slot="ai-composer" className={cn("relative", className)}>
      <style>{AI_CSS}</style>
      <VoiceAnnouncer state={voice.state} />
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 6, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, transition: { duration: 0.1 } }}
            transition={{ duration: 0.16, ease: [0.2, 0.8, 0.2, 1] }}
            className="absolute inset-x-0 bottom-full z-20 mb-2 origin-bottom overflow-hidden rounded-xl bg-popover text-popover-foreground shadow-[0_12px_40px_rgb(0_0_0/0.28)] ring-1 ring-border"
          >
            <div className="flex items-center justify-between px-3 pt-2.5 pb-1.5 font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground uppercase">
              <span>Commandes</span>
              <span className="normal-case tracking-normal">↑↓ choisir · ⏎ valider · Échap</span>
            </div>
            <ul id={listId} role="listbox" aria-label="Commandes" className="max-h-64 overflow-y-auto p-1.5 pt-0">
              {matches.length === 0 ? (
                <li role="presentation" className="px-2.5 py-3 text-[13px] text-muted-foreground">
                  Aucune commande « {slash?.query} »
                </li>
              ) : (
                matches.map((c, i) => (
                  <li
                    key={c.name}
                    id={`${listId}-${c.name}`}
                    role="option"
                    aria-selected={i === highlighted}
                    onPointerMove={() => setActive(i)}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      pick(c);
                    }}
                    className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2.5 py-1.5 aria-selected:bg-[var(--surface-2,var(--muted))]"
                  >
                    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-[var(--surface-3,var(--accent))] px-1.5 font-mono text-[12px] text-[color-mix(in_oklab,var(--primary)_60%,var(--foreground))]">/{c.name}</span>
                    <span className="grid min-w-0 flex-1">
                      <span className="truncate text-[13.5px] font-medium">{c.label}</span>
                      {c.description && <span className="truncate text-[12px] text-muted-foreground">{c.description}</span>}
                    </span>
                    {c.shortcut && <kbd className="font-mono text-[11px] text-muted-foreground">{c.shortcut}</kbd>}
                  </li>
                ))
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        onDragEnter={(e) => {
          if (accept === null || !e.dataTransfer.types.includes("Files")) return;
          e.preventDefault();
          setDragging(true);
        }}
        onDragOver={(e) => {
          if (accept === null || !e.dataTransfer.types.includes("Files")) return;
          e.preventDefault();
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={(e) => {
          if (accept === null) return;
          e.preventDefault();
          setDragging(false);
          take(Array.from(e.dataTransfer.files));
        }}
        className={cn(
          "relative rounded-[16px] bg-[var(--surface-1,var(--card))] shadow-[0_1px_2px_rgb(0_0_0/0.05),0_6px_20px_rgb(0_0_0/0.06)] transition-[box-shadow,background-color] duration-200 motion-reduce:transition-none",
          "focus-within:shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_16%,transparent),0_6px_20px_rgb(0_0_0/0.06)]",
          busy && "dahomey-silver",
          disabled && "opacity-60",
        )}
      >
        {dragging && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 grid place-items-center rounded-[16px] bg-[color-mix(in_oklab,var(--primary)_14%,var(--surface-1,var(--card)))]">
            <span className="flex items-center gap-2 text-[13px] font-medium">
              <AiIcon name="paperclip" />
              Dépose tes fichiers ici
            </span>
          </div>
        )}

        {files.length > 0 && (
          <ul aria-label="Fichiers joints" className="flex gap-2 overflow-x-auto px-3 pt-3 pb-0.5">
            {files.map((f) => (
              <li key={f.id} className="group/chip relative flex h-12 max-w-[220px] shrink-0 items-center gap-2 rounded-[10px] bg-[var(--surface-2,var(--muted))] pr-2 pl-1.5">
                {f.preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={f.preview} alt="" className="size-9 rounded-md object-cover" />
                ) : (
                  <span className="inline-flex size-9 items-center justify-center rounded-md bg-[var(--surface-3,var(--accent))] font-mono text-[9.5px] font-semibold text-muted-foreground uppercase">
                    {f.file.name.split(".").pop()?.slice(0, 4) || <AiIcon name="file" />}
                  </span>
                )}
                <span className="grid min-w-0">
                  <span className="truncate text-[12.5px] leading-tight font-medium">{f.file.name}</span>
                  <span className="font-mono text-[10.5px] leading-tight text-muted-foreground">{formatBytes(f.file.size)}</span>
                </span>
                <button type="button" aria-label={`Retirer ${f.file.name}`} onClick={() => remove(f.id)} className={cn(ICON_BUTTON, "size-6")}>
                  <AiIcon name="x" className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {refused && (
          <p role="alert" className="flex items-center gap-2 px-3.5 pt-2 text-[12.5px] text-foreground">
            <AiIcon name="info" className="size-3.5 text-destructive" />
            {refused}
          </p>
        )}

        {voiceBusy ? (
          <VoiceStrip voice={voice} className="px-3 pt-2" />
        ) : (
          <div className="flex items-start gap-1.5 px-3.5 pt-3">
            {command && (
              <span className="mt-[3px] inline-flex h-[22px] shrink-0 items-center gap-1 rounded-[6px] bg-[color-mix(in_oklab,var(--primary)_20%,transparent)] pr-0.5 pl-1.5 font-mono text-[12px] text-[color-mix(in_oklab,var(--primary)_55%,var(--foreground))]">
                /{command.name}
                <button type="button" aria-label={`Retirer la commande ${command.label}`} onClick={() => setCommand(null)} className="inline-flex size-[18px] cursor-pointer items-center justify-center rounded-[4px] outline-none hover:bg-[color-mix(in_oklab,var(--primary)_25%,transparent)] focus-visible:ring-2 focus-visible:ring-ring">
                  <AiIcon name="x" className="size-3" />
                </button>
              </span>
            )}
            <textarea
              ref={box}
              rows={1}
              value={text}
              autoFocus={autoFocus}
              disabled={disabled}
              aria-label={label}
              aria-describedby={hintId}
              aria-invalid={tooLong || undefined}
              aria-autocomplete="list"
              aria-controls={menuOpen ? listId : undefined}
              aria-activedescendant={highlighted >= 0 ? `${listId}-${matches[highlighted].name}` : undefined}
              placeholder={command ? (command.description ?? command.label) : placeholder}
              onChange={(e) => {
                setText(e.target.value);
                setCaret(e.target.selectionStart ?? e.target.value.length);
                setMenuClosed(false);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              onKeyUp={syncCaret}
              onClick={syncCaret}
              onPaste={(e) => {
                const pasted = Array.from(e.clipboardData.files);
                if (pasted.length && accept !== null) {
                  e.preventDefault();
                  take(pasted);
                }
              }}
              className="block max-h-[240px] min-h-6 w-full flex-1 resize-none bg-transparent py-0.5 text-[15px] leading-6 text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
            />
          </div>
        )}

        <div className="flex items-center gap-1 px-2 pt-1.5 pb-2">
          {accept !== null && (
            <>
              <input
                ref={fileInput}
                type="file"
                multiple
                accept={accept || undefined}
                tabIndex={-1}
                aria-hidden="true"
                className="sr-only"
                onChange={(e) => {
                  take(Array.from(e.target.files ?? []));
                  e.target.value = "";
                }}
              />
              <button type="button" aria-label="Joindre des fichiers" title="Joindre des fichiers" disabled={disabled || voiceBusy} onClick={() => fileInput.current?.click()} className={ICON_BUTTON}>
                <AiIcon name="paperclip" className="size-[17px]" />
              </button>
            </>
          )}
          {onTranscribe && (
            <button
              type="button"
              aria-label="Dicter"
              title="Dicter"
              aria-pressed={voice.state.kind === "listening"}
              disabled={disabled || busy || voiceBusy}
              onClick={() => void voice.start()}
              className={ICON_BUTTON}
            >
              <AiIcon name="mic" className="size-[17px]" />
            </button>
          )}
          {picker ?? (models.length > 1 && <ModelMenu models={models} value={currentModel} onChange={(id) => (setInnerModel(id), onModelChange?.(id))} />)}
          <span id={hintId} className={cn("ml-auto hidden pr-1.5 font-mono text-[11px] sm:inline", tooLong ? "text-destructive" : "text-muted-foreground")}>
            {tooLong ? `${text.length.toLocaleString("fr-FR")} / ${maxLength.toLocaleString("fr-FR")} caractères` : busy ? "Échap pour arrêter" : SEND_HINT[sendMode]}
          </span>
          {busy && onStop ? (
            <button
              type="button"
              aria-label="Arrêter la réponse"
              onClick={onStop}
              className="ml-auto inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-foreground text-background outline-none transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 sm:ml-0 motion-reduce:transition-none"
            >
              <AiIcon name="stop" className="size-4" />
            </button>
          ) : (
            <button
              type="button"
              aria-label="Envoyer"
              disabled={!canSend}
              onClick={send}
              className="ml-auto inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground outline-none transition-[transform,opacity,background-color] duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:cursor-default disabled:bg-[var(--surface-3,var(--accent))] disabled:text-muted-foreground sm:ml-0 motion-reduce:transition-none"
            >
              <AiIcon name="arrowUp" className="size-[18px]" strokeWidth={2} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** The model menu of the toolbar: a radio group in a Base UI menu, the current one marked by the rosette. */
export function ModelMenu({ models, value, onChange }: { models: ComposerModel[]; value?: string; onChange: (id: string) => void }) {
  const current = models.find((m) => m.id === value) ?? models[0];
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={`Modèle : ${current?.label}`}
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 text-[13px] font-medium text-muted-foreground outline-none transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] data-popup-open:text-foreground motion-reduce:transition-none"
      >
        <AiIcon name="sparkle" className="size-3.5" />
        {current?.label}
        <AiIcon name="chevronDown" className="size-3" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="top" align="start" sideOffset={8} className="z-50 outline-none">
          <Menu.Popup className="w-72 origin-(--transform-origin) rounded-xl bg-popover p-1.5 text-popover-foreground shadow-[0_12px_40px_rgb(0_0_0/0.28)] ring-1 ring-border outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none">
            <Menu.RadioGroup value={current?.id} onValueChange={(v) => onChange(String(v))}>
              {models.map((m) => (
                <Menu.RadioItem key={m.id} value={m.id} closeOnClick className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 outline-none select-none data-highlighted:bg-[var(--surface-2,var(--muted))]">
                  <span className="grid min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-[13.5px] font-medium">
                      {m.label}
                      {m.tag && <span className="rounded-[4px] bg-[var(--surface-3,var(--accent))] px-1.5 py-px font-mono text-[10px] font-normal text-muted-foreground">{m.tag}</span>}
                    </span>
                    {m.description && <span className="text-[12px] leading-snug text-muted-foreground">{m.description}</span>}
                  </span>
                  <Menu.RadioItemIndicator keepMounted={false}>
                    <AiRosette size={16} />
                  </Menu.RadioItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
