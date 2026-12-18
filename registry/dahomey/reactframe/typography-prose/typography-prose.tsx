"use client";

/**
 * Typography Prose, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface TypographyProseProps {
  /** Rich content: your own elements, or use html for a string (from Markdown or a CMS). */
  children?: React.ReactNode;
  html?: string;
  size?: "sm" | "base" | "lg";
  /** Line length cap, e.g. "68ch". */
  measure?: string;
  /** Give h2 / h3 ids and a # link that appears on hover. */
  anchors?: boolean;
  /** Put a Copy button on code blocks. */
  copyCode?: boolean;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { text: "color-mix(in srgb, var(--foreground) 78%, transparent)", strong: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 50%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", code: "color-mix(in srgb, var(--foreground) 7%, transparent)", pre: "var(--surface-1)", link: "var(--foreground)", mark: "color-mix(in srgb, var(--destructive) 30%, transparent)", accent: "var(--destructive)" },
  light: { text: "color-mix(in srgb, var(--foreground) 78%, transparent)", strong: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 50%, transparent)", line: "color-mix(in srgb, var(--foreground) 10%, transparent)", code: "color-mix(in srgb, var(--foreground) 6%, transparent)", pre: "var(--background)", link: "var(--foreground)", mark: "color-mix(in srgb, var(--destructive) 30%, transparent)", accent: "var(--destructive)" },
};

const SIZES = { sm: 14.5, base: 16.5, lg: 18.5 };

const slug = (t: string) =>
  t
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 60);

function css(scope: string, p: (typeof PALETTES)["dark"], fs: number, measure: string) {
  const s = `[data-prose="${scope}"]`;
  return `
${s}{color:${p.text};font-size:${fs}px;line-height:1.7;max-width:${measure};font-family:var(--font-sans)}
${s}>*+*{margin-top:1.15em}
${s} :where(h1,h2,h3,h4){color:${p.strong};font-weight:650;letter-spacing:-0.02em;line-height:1.2;text-wrap:balance;scroll-margin-top:80px;position:relative}
${s} h1{font-size:2.15em;margin-top:0}
${s} h2{font-size:1.5em;margin-top:2em}
${s} h3{font-size:1.2em;margin-top:1.6em}
${s} :where(h2,h3)+*{margin-top:0.6em}
${s} p{text-wrap:pretty}
${s} strong{color:${p.strong};font-weight:600}
${s} a{color:${p.link};text-decoration:underline;text-decoration-color:${p.line};text-underline-offset:0.2em;text-decoration-thickness:1.5px;transition:text-decoration-color .2s}
${s} a:hover{text-decoration-color:${p.link}}
${s} :where(ul,ol){padding-left:1.4em}
${s} ul{list-style:disc}
${s} ol{list-style:decimal}
${s} li{margin-top:0.4em;padding-left:0.2em}
${s} ul>li::marker{color:${p.muted}}
${s} ol>li::marker{color:${p.muted};font-variant-numeric:tabular-nums}
${s} blockquote{margin-left:0;padding-left:1.1em;border-left:3px solid ${p.accent};color:${p.strong};font-style:normal;font-size:1.08em}
${s} :not(pre)>code{background:${p.code};color:${p.strong};padding:0.15em 0.4em;border-radius:6px;font-size:0.86em;font-family:var(--font-mono)}
${s} pre{position:relative;background:${p.pre};border:1px solid ${p.line};border-radius:14px;padding:1em 1.2em;overflow-x:auto;font-size:0.84em;line-height:1.65}
${s} pre code{font-family:var(--font-mono);color:${p.strong}}
${s} mark{background:${p.mark};color:inherit;padding:0 0.15em;border-radius:3px}
${s} kbd{font-family:inherit;font-size:0.8em;padding:0.1em 0.45em;border:1px solid ${p.line};border-bottom-width:2px;border-radius:6px;color:${p.strong}}
${s} hr{border:0;border-top:1px solid ${p.line};margin:2.4em 0}
${s} table{width:100%;border-collapse:collapse;font-size:0.92em}
${s} th{color:${p.strong};font-weight:600;text-align:left;border-bottom:1px solid ${p.line};padding:0.6em 0.8em}
${s} td{border-bottom:1px solid ${p.line};padding:0.6em 0.8em}
${s} :where(img,figure){border-radius:14px;max-width:100%}
${s} figcaption{color:${p.muted};font-size:0.85em;margin-top:0.6em;text-align:center}
${s} .prose-anchor{position:absolute;left:-1em;opacity:0;color:${p.muted};text-decoration:none;transition:opacity .15s;font-weight:400}
${s} :where(h2,h3):hover .prose-anchor,${s} .prose-anchor:focus{opacity:1}
${s} .prose-copy{position:absolute;top:0.55em;right:0.55em;font:600 11.5px Inter,sans-serif;padding:0.35em 0.7em;border-radius:8px;border:1px solid ${p.line};background:${p.pre};color:${p.muted};cursor:pointer;opacity:0;transition:opacity .15s,color .15s}
${s} pre:hover .prose-copy,${s} .prose-copy:focus-visible{opacity:1}
${s} .prose-copy[data-done]{color:${p.strong}}
`;
}

export function TypographyProse({ children, html, size = "base", measure = "68ch", anchors = true, copyCode = true, theme: themeProp, className }: TypographyProseProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const scope = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const ref = React.useRef<HTMLDivElement>(null);

  // Decorate the rendered content: heading ids + # links, and copy buttons on code blocks.
  React.useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const added: HTMLElement[] = [];
    if (anchors) {
      root.querySelectorAll<HTMLElement>("h2, h3").forEach((h) => {
        if (!h.id) h.id = slug(h.textContent ?? "");
        if (h.querySelector(".prose-anchor")) return;
        const a = document.createElement("a");
        a.href = `#${h.id}`;
        a.className = "prose-anchor";
        a.textContent = "#";
        a.setAttribute("aria-label", `Link to ${h.textContent}`);
        h.prepend(a);
        added.push(a);
      });
    }
    if (copyCode) {
      root.querySelectorAll<HTMLElement>("pre").forEach((pre) => {
        if (pre.querySelector(".prose-copy")) return;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "prose-copy";
        b.textContent = "Copy";
        b.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(pre.querySelector("code")?.textContent ?? pre.textContent ?? "");
          } catch {
            // Clipboard blocked; still confirm so the button doesn't feel dead.
          }
          b.textContent = "Copied";
          b.setAttribute("data-done", "");
          window.setTimeout(() => {
            b.textContent = "Copy";
            b.removeAttribute("data-done");
          }, 1400);
        });
        pre.appendChild(b);
        added.push(b);
      });
    }
    return () => added.forEach((el) => el.remove());
  }, [anchors, copyCode, html, children]);

  return (
    <>
      <style>{css(scope, p, SIZES[size], measure)}</style>
      {html !== undefined ? (
        <div ref={ref} data-prose={scope} className={cn(className)} dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <div ref={ref} data-prose={scope} className={cn(className)}>
          {children ?? <SampleArticle />}
        </div>
      )}
    </>
  );
}

function SampleArticle() {
  return (
    <>
      <h1>Designing calm interfaces</h1>
      <p>
        Calm software does its job and gets out of the way. It shows what matters now, explains itself when asked, and never makes you <mark>hunt for the next step</mark>. Here are the habits we lean on.
      </p>
      <h2>Start from the content</h2>
      <p>
        Write the real words first, then design around them. Placeholder text hides problems: long names, empty states, <a href="#">awkward translations</a>.
      </p>
      <ul>
        <li>One primary action per screen</li>
        <li>Plain labels over clever ones</li>
        <li>
          Shortcuts for power users, like <kbd>⌘</kbd> <kbd>K</kbd>
        </li>
      </ul>
      <blockquote>Good design is as little design as possible.</blockquote>
      <h2>Ship small, often</h2>
      <p>
        Keep changes small enough to review in one sitting. A tiny helper like <code>formatPrice()</code> is easier to trust than a new framework.
      </p>
      <pre>
        <code>{`export function formatPrice(cents: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}`}</code>
      </pre>
      <h3>What we measure</h3>
      <table>
        <thead>
          <tr>
            <th>Signal</th>
            <th>Target</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Time to first action</td>
            <td>&lt; 10 s</td>
          </tr>
          <tr>
            <td>Support tickets per 1k users</td>
            <td>&lt; 4</td>
          </tr>
        </tbody>
      </table>
    </>
  );
}

export default TypographyProse;
