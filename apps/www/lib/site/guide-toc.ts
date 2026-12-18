import type { ReactNode } from "react";
import type { TocEntry } from "@/components/site/circuit-toc";

/** A heading of a guide page, as fumadocs lists it. */
export type GuideHeading = { title: ReactNode; url: string; depth: number };

/** The plain text of a heading title (a string, or elements around strings). */
export function textOf(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (typeof node === "object" && "props" in node) {
    return textOf((node.props as { children?: ReactNode }).children);
  }
  return "";
}

/**
 * The circuit table of contents of a guide page: its second-level headings
 * (the third level stays in the text, so the circuit stays short).
 */
export function guideToc(headings: GuideHeading[]): TocEntry[] {
  return headings
    .filter((h) => h.depth === 2 && h.url.startsWith("#"))
    .map((h) => ({ id: decodeURIComponent(h.url.slice(1)), label: textOf(h.title).trim() }))
    .filter((entry) => entry.id && entry.label);
}
