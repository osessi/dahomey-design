/*
 * Token input: a field that turns what is typed into tokens (e-mails, tags, people).
 *
 * Entrée, Tab, a comma or a semicolon makes a token; a pasted list is split. Suggestions
 * filter as you type (accents ignored) and are picked with the arrows and Entrée. A value
 * that fails `validate` stays, marked, with its message, so nothing typed is lost. Backspace
 * in an empty field selects the last token, a second Backspace removes it; the arrows move
 * between tokens and Suppr removes the focused one.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Highlight, Icon, LiveRegion, OPTION, POPUP, useControllableState } from "./data-ui";
import { normalizeText } from "./filters";

export type TokenSuggestion = { value: string; label?: string; description?: string; icon?: React.ReactNode };

export type TokenInputProps = {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (tokens: string[]) => void;
  /** Proposed values, filtered as the person types. */
  suggestions?: (TokenSuggestion | string)[];
  /** Accept values that are not suggestions. Default true. */
  allowCustom?: boolean;
  /** Return a message for a wrong token; it stays, marked. */
  validate?: (token: string) => string | null;
  /** Cleans a typed value before it becomes a token. Default: trim. */
  transform?: (raw: string) => string;
  /** Characters that end a token. Default comma and semicolon. */
  separators?: string[];
  /** Most tokens allowed. */
  max?: number;
  placeholder?: string;
  /** Accessible name of the field. */
  label: string;
  id?: string;
  locale?: "fr" | "en";
  className?: string;
};

const T = {
  fr: {
    remove: (t: string) => `Retirer ${t}`,
    added: (t: string) => `${t} ajouté`,
    removed: (t: string) => `${t} retiré`,
    full: (n: number) => `${n} au plus`,
    suggestions: "Suggestions",
    add: (t: string) => `Ajouter « ${t} »`,
  },
  en: {
    remove: (t: string) => `Remove ${t}`,
    added: (t: string) => `${t} added`,
    removed: (t: string) => `${t} removed`,
    full: (n: number) => `${n} at most`,
    suggestions: "Suggestions",
    add: (t: string) => `Add “${t}”`,
  },
};

export function TokenInput({
  value,
  defaultValue,
  onValueChange,
  suggestions = [],
  allowCustom = true,
  validate,
  transform = (s) => s.trim(),
  separators = [",", ";"],
  max,
  placeholder,
  label,
  id,
  locale = "fr",
  className,
}: TokenInputProps) {
  const t = T[locale];
  const autoId = React.useId();
  const inputId = id ?? `${autoId}-input`;
  const listId = `${autoId}-list`;
  const [tokens, setTokens] = useControllableState(value, defaultValue ?? [], onValueChange);
  const [text, setText] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [highlight, setHighlight] = React.useState(0);
  const [announce, setAnnounce] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const tokenRefs = React.useRef<(HTMLSpanElement | null)[]>([]);

  const all = React.useMemo(() => suggestions.map((s) => (typeof s === "string" ? { value: s } : s)), [suggestions]);
  const labelOf = (v: string) => all.find((s) => s.value === v)?.label ?? v;
  const full = max !== undefined && tokens.length >= max;

  const matches = React.useMemo(() => {
    const q = normalizeText(text);
    return all.filter((s) => !tokens.includes(s.value) && (q === "" || normalizeText(`${s.label ?? ""} ${s.value} ${s.description ?? ""}`).includes(q))).slice(0, 8);
  }, [all, text, tokens]);
  const custom = allowCustom && text.trim() !== "" && !all.some((s) => normalizeText(s.value) === normalizeText(text) || normalizeText(s.label ?? "") === normalizeText(text));
  const options = [...matches.map((m) => ({ kind: "suggestion" as const, ...m })), ...(custom ? [{ kind: "custom" as const, value: transform(text) }] : [])];
  const showList = open && options.length > 0 && !full;

  const add = (raw: string[]) => {
    const next = [...tokens];
    for (const r of raw) {
      const v = transform(r);
      if (!v || next.includes(v)) continue;
      if (!allowCustom && !all.some((s) => s.value === v)) continue;
      if (max !== undefined && next.length >= max) break;
      next.push(v);
    }
    if (next.length !== tokens.length) {
      setTokens(next);
      setAnnounce(t.added(next.slice(tokens.length).map(labelOf).join(", ")));
    }
    setText("");
    setHighlight(0);
  };

  const removeAt = (i: number, focusAfter: "input" | "neighbour" = "input") => {
    const token = tokens[i];
    if (token === undefined) return;
    setTokens(tokens.filter((_, j) => j !== i));
    setAnnounce(t.removed(labelOf(token)));
    requestAnimationFrame(() => {
      if (focusAfter === "neighbour" && tokens.length > 1) tokenRefs.current[Math.min(i, tokens.length - 2)]?.focus();
      else inputRef.current?.focus();
    });
  };

  const commitText = () => {
    if (showList && options[highlight]) {
      add([options[highlight].value]);
      return true;
    }
    if (text.trim() && allowCustom) {
      add([text]);
      return true;
    }
    return false;
  };

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const caretAtStart = e.currentTarget.selectionStart === 0 && e.currentTarget.selectionEnd === 0;
    if (e.key === "ArrowDown" && options.length) {
      e.preventDefault();
      setOpen(true);
      setHighlight((h) => (h + 1) % options.length);
    } else if (e.key === "ArrowUp" && options.length) {
      e.preventDefault();
      setOpen(true);
      setHighlight((h) => (h - 1 + options.length) % options.length);
    } else if (e.key === "Enter") {
      if (commitText()) e.preventDefault();
    } else if (e.key === "Tab" && text.trim()) {
      if (commitText()) e.preventDefault();
    } else if (separators.includes(e.key)) {
      e.preventDefault();
      if (text.trim()) add([text]);
    } else if (e.key === "Escape" && showList) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    } else if ((e.key === "Backspace" || e.key === "ArrowLeft") && caretAtStart && tokens.length) {
      e.preventDefault();
      tokenRefs.current[tokens.length - 1]?.focus();
    }
  };

  const onTokenKey = (i: number) => (e: React.KeyboardEvent<HTMLSpanElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      tokenRefs.current[Math.max(0, i - 1)]?.focus();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      if (i === tokens.length - 1) inputRef.current?.focus();
      else tokenRefs.current[i + 1]?.focus();
    } else if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      removeAt(i, e.key === "Delete" ? "neighbour" : "input");
    } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
      inputRef.current?.focus();
    }
  };

  const errors = validate ? tokens.map((tk) => validate(tk)) : [];
  const invalidCount = errors.filter(Boolean).length;

  return (
    <div className={cn("relative", className)} data-slot="token-input">
      <LiveRegion message={announce} />
      <div
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) {
            e.preventDefault();
            inputRef.current?.focus();
          }
        }}
        className="flex min-h-9 w-full cursor-text flex-wrap items-center gap-1 rounded-md bg-input/60 px-1.5 py-1 transition-[background-color,box-shadow] duration-150 focus-within:bg-input focus-within:inset-ring-1 focus-within:inset-ring-ring hover:bg-input motion-reduce:transition-none"
        role="group"
        aria-label={label}
      >
        {tokens.map((tk, i) => {
          const err = errors[i];
          return (
            <span
              key={tk}
              ref={(el) => {
                tokenRefs.current[i] = el;
              }}
              tabIndex={-1}
              onKeyDown={onTokenKey(i)}
              title={err ?? undefined}
              aria-invalid={err ? true : undefined}
              aria-label={err ? `${labelOf(tk)} : ${err}` : labelOf(tk)}
              className={cn(
                "inline-flex h-6 max-w-full items-center gap-1 rounded-[5px] pr-0.5 pl-2 text-[12px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
                err ? "bg-[color-mix(in_oklab,var(--destructive)_18%,transparent)] text-foreground underline decoration-destructive decoration-wavy decoration-1 underline-offset-[3px]" : "bg-surface-3 text-foreground",
              )}
              data-slot="token"
            >
              <span className="truncate">{labelOf(tk)}</span>
              <button
                type="button"
                tabIndex={-1}
                aria-label={t.remove(labelOf(tk))}
                onClick={() => removeAt(i)}
                className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-muted-foreground transition-colors hover:bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)] hover:text-foreground"
              >
                <Icon.close className="size-3" />
              </button>
            </span>
          );
        })}
        <input
          ref={inputRef}
          id={inputId}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList ? `${listId}-${highlight}` : undefined}
          aria-describedby={invalidCount ? `${autoId}-err` : undefined}
          value={text}
          disabled={false}
          readOnly={full}
          placeholder={full ? t.full(max!) : tokens.length ? "" : placeholder}
          onChange={(e) => {
            setText(e.currentTarget.value);
            setOpen(true);
            setHighlight(0);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onInputKey}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData("text");
            const parts = pasted.split(new RegExp(`[${["\n", "\r", "\t", ...separators].map((s) => s.replace(/[\\\]^-]/g, "\\$&")).join("")}]+`));
            if (parts.length > 1) {
              e.preventDefault();
              add(parts);
            }
          }}
          className="h-6 min-w-[8ch] flex-1 bg-transparent px-1 text-[13px] text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>
      {invalidCount > 0 && (
        <p id={`${autoId}-err`} className="mt-1.5 flex items-center gap-1 text-[12px] text-destructive">
          <Icon.warning className="size-3.5" />
          {errors.find(Boolean)}
          {invalidCount > 1 && ` (+${invalidCount - 1})`}
        </p>
      )}
      {showList && (
        <ul id={listId} role="listbox" aria-label={t.suggestions} className={cn(POPUP, "absolute top-full right-0 left-0 z-50 mt-1.5 max-h-64 overflow-y-auto p-1")}>
          {options.map((o, i) => (
            <li
              key={`${o.kind}:${o.value}`}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === highlight}
              data-highlighted={i === highlight ? "" : undefined}
              onMouseDown={(e) => {
                e.preventDefault();
                add([o.value]);
              }}
              onMouseMove={() => setHighlight(i)}
              className={cn(OPTION, "h-auto min-h-8 py-1.5")}
            >
              {o.kind === "custom" ? (
                <>
                  <Icon.plus className="text-muted-foreground" />
                  <span className="truncate">{t.add(o.value)}</span>
                </>
              ) : (
                <>
                  {o.icon}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">
                      <Highlight text={o.label ?? o.value} query={text} />
                    </span>
                    {o.description && (
                      <span className="block truncate text-[12px] text-muted-foreground">
                        <Highlight text={o.description} query={text} />
                      </span>
                    )}
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
