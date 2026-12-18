/**
 * pdfcn demo kit, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ReactNode } from "react";

export type PdfSheetProps = {
  /** The page size, in CSS pixels (PDF points × 96/72). */
  width: number;
  height: number;
  /** The page margin the docs' preview renders with, in CSS pixels. */
  margin: number;
  /** A component: the sheet is as tall as its content. A document keeps its page height. */
  fit: boolean;
  /** The item's page shows the whole document; a catalogue card shows its top. */
  full?: boolean;
  children: ReactNode;
};

/**
 * One sheet of paper, the way Takumi lays a page out before it writes the PDF: the document's own HTML
 * (Takumi's primitives are <div> and <span> with inline styles), black on white whatever the site's mode.
 * Page counters are filled by Takumi when it paginates; on a single sheet they read 1.
 */
export function PdfSheet({ width, height, margin, fit, full = false, children }: PdfSheetProps) {
  const crop = !full && !fit && height > 1000 ? Math.round(height * 0.62) : undefined;
  return (
    <div
      data-pdf-sheet=""
      style={{
        width,
        ...(fit ? { minHeight: 0 } : { minHeight: crop ?? height }),
        ...(crop ? { height: crop, overflow: "hidden" } : {}),
        padding: margin,
        boxSizing: "border-box",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        background: "#ffffff",
        color: "#000000",
        fontFamily: "Helvetica, Arial, sans-serif",
        fontSize: 16,
        lineHeight: 1.2,
        textAlign: "left",
        borderRadius: 2,
      }}
    >
      <style>{"[data-pdf-sheet] .pageNumber:empty::after,[data-pdf-sheet] .totalPages:empty::after{content:'1'}"}</style>
      {children}
    </div>
  );
}

/** The generic family each theme font falls back to in a browser that does not have it (preview only). */
const GENERIC: Record<string, string> = {
  Helvetica: "Helvetica, Arial, sans-serif",
  "Times-Roman": "'Times New Roman', Times, serif",
  Courier: "'Courier New', Courier, monospace",
  Inter: "Inter, Helvetica, Arial, sans-serif",
  Lato: "Lato, 'Helvetica Neue', Arial, sans-serif",
  "Open Sans": "'Open Sans', 'Helvetica Neue', Arial, sans-serif",
  Nunito: "Nunito, 'Trebuchet MS', 'Helvetica Neue', sans-serif",
  Merriweather: "Merriweather, Georgia, serif",
  Lora: "Lora, Georgia, serif",
  "Playfair Display": "'Playfair Display', Didot, 'Bodoni 72', Georgia, serif",
  "JetBrains Mono": "'JetBrains Mono', Menlo, Consolas, monospace",
  "Source Code Pro": "'Source Code Pro', Menlo, Consolas, monospace",
};

type ThemeFonts = { typography: { body: { fontFamily: string }; heading: { fontFamily: string } } };

/** A theme whose fonts name a fallback family, so a sheet shows its character without the PDF's embedded fonts. */
export function withFallbacks<T extends ThemeFonts>(theme: T): T {
  const stack = (f: string) => GENERIC[f] ?? f;
  return {
    ...theme,
    typography: {
      ...theme.typography,
      body: { ...theme.typography.body, fontFamily: stack(theme.typography.body.fontFamily) },
      heading: { ...theme.typography.heading, fontFamily: stack(theme.typography.heading.fontFamily) },
    },
  };
}
