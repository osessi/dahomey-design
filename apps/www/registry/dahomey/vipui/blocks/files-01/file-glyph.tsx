/**
 * Gestionnaire de fichiers, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FileAudio as FileAudioIcon, FileText as FileDocIcon, FileText as FileMdIcon, FileText as FilePdfIcon, Presentation as FilePptIcon, FileImage as FileSvgIcon, FileVideo as FileVideoIcon, FileSpreadsheet as FileXlsIcon, FileArchive as FileZipIcon, Image as ImageIcon } from "lucide-react";
import type { ComponentType } from "react";
import { cn } from "../../ui/utils";
import { PenTool as FigmaMark } from "lucide-react";
import type { FileKind } from "./data";

const glyphs: Record<
  FileKind,
  {
    icon: ComponentType<{ size?: number; className?: string }>;
    tone: string;
    label: string;
  }
> = {
  image: { icon: ImageIcon, tone: "text-[color-mix(in_oklab,var(--brand-3)_58%,var(--foreground))]", label: "Image" },
  pdf: { icon: FilePdfIcon, tone: "text-destructive", label: "PDF" },
  document: { icon: FileDocIcon, tone: "text-[color-mix(in_oklab,var(--primary)_68%,var(--foreground))]", label: "DOCX" },
  sheet: { icon: FileXlsIcon, tone: "text-[color-mix(in_oklab,var(--brand-3)_58%,var(--foreground))]", label: "XLSX" },
  video: { icon: FileVideoIcon, tone: "text-[color-mix(in_oklab,var(--primary)_68%,var(--foreground))]", label: "MP4" },
  design: { icon: FigmaMark, tone: "text-[color-mix(in_oklab,var(--primary)_68%,var(--foreground))]", label: "FIG" },
  archive: { icon: FileZipIcon, tone: "text-muted-foreground", label: "ZIP" },
  audio: { icon: FileAudioIcon, tone: "text-[color-mix(in_oklab,var(--primary)_68%,var(--foreground))]", label: "MP3" },
  markdown: { icon: FileMdIcon, tone: "text-foreground", label: "MD" },
  presentation: {
    icon: FilePptIcon,
    tone: "text-[color-mix(in_oklab,var(--primary)_68%,var(--foreground))]",
    label: "KEY",
  },
  vector: { icon: FileSvgIcon, tone: "text-[color-mix(in_oklab,var(--primary)_68%,var(--foreground))]", label: "SVG" },
};

export function FileGlyph({
  kind,
  className,
  iconSize = 22,
}: {
  kind: FileKind;
  className?: string;
  iconSize?: number;
}) {
  const glyph = glyphs[kind];
  const GlyphIcon = glyph.icon;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-lg bg-muted/70 ring-1 ring-border/60",
        className,
      )}
    >
      <GlyphIcon size={iconSize} className={glyph.tone} />
    </span>
  );
}

export function fileKindLabel(kind: FileKind) {
  return glyphs[kind].label;
}
