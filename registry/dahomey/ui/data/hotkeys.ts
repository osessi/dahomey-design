/*
 * Keyboard shortcuts: parse « mod+k », « shift+? » or a sequence « g i », match them against
 * key events, and show them the way the platform writes them (⌘ on a Mac, Ctrl elsewhere).
 * Shared by the command palette, the shortcut sheet and the data table.
 */
"use client";

import * as React from "react";

export type KeyCombo = { key: string; mod: boolean; shift: boolean; alt: boolean; ctrl: boolean };

/** A shortcut is one combo or a sequence of combos pressed one after the other. */
export type Shortcut = KeyCombo[];

const ALIASES: Record<string, string> = {
  esc: "escape",
  return: "enter",
  space: " ",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
  del: "delete",
  plus: "+",
};

/** Parses « mod+shift+p », « ? » or a sequence « g i ». `mod` is ⌘ on Apple, Ctrl elsewhere. */
export function parseShortcut(text: string): Shortcut {
  return text
    .trim()
    .split(/\s+/)
    .map((part) => {
      const keys = part === "+" ? ["+"] : part.split("+").filter(Boolean);
      const combo: KeyCombo = { key: "", mod: false, shift: false, alt: false, ctrl: false };
      for (const raw of keys) {
        const k = raw.toLowerCase();
        if (k === "mod" || k === "cmd" || k === "meta") combo.mod = true;
        else if (k === "shift") combo.shift = true;
        else if (k === "alt" || k === "option") combo.alt = true;
        else if (k === "ctrl" || k === "control") combo.ctrl = true;
        else combo.key = ALIASES[k] ?? k;
      }
      return combo;
    });
}

export function isApple(): boolean {
  if (typeof navigator === "undefined") return true;
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  return /mac|iphone|ipad|ipod/i.test(nav.userAgentData?.platform ?? nav.platform ?? nav.userAgent);
}

type KeyLike = Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey">;

/**
 * Whether a key event is this combo. Punctuation that needs Shift on some layouts (« ? »)
 * matches with or without Shift when the combo does not ask for it explicitly.
 */
export function matchesCombo(event: KeyLike, combo: KeyCombo, apple = isApple()): boolean {
  const key = event.key.toLowerCase();
  if (key !== combo.key) return false;
  const modPressed = apple ? event.metaKey : event.ctrlKey;
  if (combo.mod !== modPressed) return false;
  if (combo.ctrl && !event.ctrlKey) return false;
  if (!combo.ctrl && !combo.mod && (event.ctrlKey || event.metaKey)) return false;
  if (combo.alt !== event.altKey) return false;
  const printable = combo.key.length === 1 && !/[a-z0-9]/.test(combo.key);
  if (!printable && combo.shift !== event.shiftKey) return false;
  return true;
}

/** Whether the event happens while typing, where single-key shortcuts must stay quiet. */
export function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === "TEXTAREA" || tag === "SELECT") return true;
  if (tag === "INPUT") {
    const type = (target as HTMLInputElement).type;
    return !["checkbox", "radio", "button", "submit", "reset", "range", "color"].includes(type);
  }
  return false;
}

const MAC: Record<string, string> = { mod: "⌘", shift: "⇧", alt: "⌥", ctrl: "⌃" };
const PC: Record<string, string> = { mod: "Ctrl", shift: "Maj", alt: "Alt", ctrl: "Ctrl" };
const KEY_NAMES: Record<string, string> = {
  arrowup: "↑",
  arrowdown: "↓",
  arrowleft: "←",
  arrowright: "→",
  enter: "↵",
  escape: "Échap",
  backspace: "⌫",
  delete: "Suppr",
  " ": "Espace",
  tab: "Tab",
  pageup: "Page ↑",
  pagedown: "Page ↓",
  home: "Début",
  end: "Fin",
};

/**
 * The keys of a shortcut as the platform writes them, one entry per key cap:
 * `formatShortcut("mod+k")` → [["⌘", "K"]] on a Mac, [["Ctrl", "K"]] elsewhere;
 * a sequence gives one group per step.
 */
export function formatShortcut(text: string, apple = isApple()): string[][] {
  const names = apple ? MAC : PC;
  return parseShortcut(text).map((c) => {
    const caps: string[] = [];
    if (c.ctrl) caps.push(names.ctrl);
    if (c.mod) caps.push(names.mod);
    if (c.alt) caps.push(names.alt);
    if (c.shift) caps.push(names.shift);
    caps.push(KEY_NAMES[c.key] ?? (c.key.length === 1 ? c.key.toUpperCase() : c.key[0].toUpperCase() + c.key.slice(1)));
    return caps;
  });
}

/** Spoken form for aria-keyshortcuts: « Meta+K », « G I ». */
export function ariaShortcut(text: string, apple = isApple()): string {
  return parseShortcut(text)
    .map((c) => [c.ctrl && "Control", c.mod && (apple ? "Meta" : "Control"), c.alt && "Alt", c.shift && "Shift", c.key === " " ? "Space" : c.key.length === 1 ? c.key.toUpperCase() : c.key[0].toUpperCase() + c.key.slice(1)].filter(Boolean).join("+"))
    .join(" ");
}

/* ---------------------------------------------------------------- matcher */

export type Binding = {
  keys: string;
  run: (event: KeyboardEvent) => void;
  /** Fire even while typing in a field. Default: only shortcuts with a modifier do. */
  allowInInput?: boolean;
};

/**
 * A stateful matcher for several bindings, sequences included: feed it key events, it runs
 * the binding whose keys were just completed. A sequence waits `timeout` ms between steps.
 */
export function createMatcher(bindings: Binding[], options: { timeout?: number; apple?: boolean } = {}) {
  const timeout = options.timeout ?? 1000;
  const parsed = bindings.map((b) => ({ binding: b, shortcut: parseShortcut(b.keys) }));
  let buffer: KeyboardEvent[] = [];
  let last = 0;
  return function handle(event: KeyboardEvent): boolean {
    if (["Shift", "Meta", "Control", "Alt"].includes(event.key)) return false;
    const now = event.timeStamp || Date.now();
    if (now - last > timeout) buffer = [];
    last = now;
    buffer = [...buffer, event].slice(-4);
    const typing = isTyping(event.target);
    for (const { binding, shortcut } of parsed) {
      const steps = shortcut.length;
      if (buffer.length < steps) continue;
      const tail = buffer.slice(-steps);
      const hit = shortcut.every((combo, i) => matchesCombo(tail[i], combo, options.apple));
      if (!hit) continue;
      const hasModifier = shortcut.some((c) => c.mod || c.ctrl || c.alt);
      if (typing && !binding.allowInInput && !hasModifier) continue;
      buffer = [];
      binding.run(event);
      return true;
    }
    return false;
  };
}

/**
 * Binds shortcuts on `target` (the window by default) while the component is mounted.
 * A matched shortcut prevents the browser default and stops the event there.
 */
export function useHotkeys(bindings: Binding[], options: { target?: React.RefObject<HTMLElement | null>; enabled?: boolean; timeout?: number } = {}) {
  const ref = React.useRef(bindings);
  React.useEffect(() => {
    ref.current = bindings;
  });
  const keysSignature = bindings.map((b) => `${b.keys}:${b.allowInInput ? 1 : 0}`).join("|");
  const { target, enabled = true, timeout } = options;
  React.useEffect(() => {
    if (!enabled) return;
    const proxies = keysSignature
      .split("|")
      .filter(Boolean)
      .map((sig, i) => ({ keys: sig.slice(0, sig.lastIndexOf(":")), allowInInput: sig.endsWith(":1"), run: (e: KeyboardEvent) => ref.current[i]?.run(e) }));
    const match = createMatcher(proxies, { timeout });
    const el: HTMLElement | Window = target?.current ?? window;
    const onKey = (event: Event) => {
      const e = event as KeyboardEvent;
      if (e.defaultPrevented) return;
      if (match(e)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [keysSignature, target, enabled, timeout]);
}

/** True once mounted on an Apple platform; false on the server and on first render. */
export function useIsApple(): boolean {
  return React.useSyncExternalStore(noopSubscribe, isApple, () => false);
}

const noopSubscribe = () => () => {};
