/**
 * BJORK UI, tables/table-theme.ts, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from "react";

export type BjorkTableThemeMode = "light" | "dark" | "auto";

export function useBjorkTableIsDark(
  resolvedTheme?: string,
  forcedTheme?: Exclude<BjorkTableThemeMode, "auto">
) {
  const [documentTheme, setDocumentTheme] = useState<"light" | "dark" | null>(null);
  const [previewTheme, setPreviewTheme] = useState<"light" | "dark" | null>(null);
  // Server and first client render must agree, otherwise React keeps the
  // server-rendered (dark) classes when the real theme resolves to light.
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const syncDocumentTheme = () => {
      const root = document.documentElement;
      const searchParams = new URLSearchParams(window.location.search);
      const theme = searchParams.get("theme");

      setPreviewTheme(theme === "light" || theme === "dark" ? theme : null);

      setDocumentTheme(
        root.classList.contains("light")
          ? "light"
          : root.classList.contains("dark")
            ? "dark"
            : null
      );
    };

    syncDocumentTheme();

    const observer = new MutationObserver(syncDocumentTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  const activeTheme =
    forcedTheme ?? previewTheme ?? documentTheme ?? (mounted ? resolvedTheme : undefined);

  return activeTheme !== "light";
}

export function getBjorkTablePalette(isDark: boolean) {
  return {
    container: isDark
      ? "border-[var(--border)] bg-[var(--card)]"
      : "border-[var(--border)] bg-[var(--card)]",
    header: isDark
      ? "border-[var(--border)] bg-[var(--surface-2)] text-[var(--foreground)]/42"
      : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--foreground)]/60",
    row: isDark
      ? "border-[var(--border)] hover:bg-[var(--surface-2)]/70"
      : "border-[var(--border)] hover:bg-[var(--surface-3)]/72",
    selectedRow: isDark
      ? "border-[var(--border)] bg-[var(--surface-2)]"
      : "border-[var(--input)] bg-[var(--surface-3)]",
    control: isDark
      ? "border-[var(--border)] bg-[var(--surface-2)] text-[var(--foreground)]/70 hover:bg-[var(--surface-3)]"
      : "border-[var(--input)] bg-[var(--card)] text-[var(--foreground)]/68 hover:bg-[var(--surface-3)]",
    menu: isDark
      ? "border-[var(--border)] bg-[var(--surface-2)] text-[var(--foreground)]/76"
      : "border-[var(--input)] bg-[var(--card)] text-[var(--foreground)]/76",
    menuItem: isDark ? "hover:bg-[var(--surface-3)]" : "hover:bg-[var(--surface-3)]",
    menuActive: isDark ? "bg-[var(--surface-3)]" : "bg-[var(--surface-3)]",
    divider: isDark ? "border-[var(--border)]" : "border-[var(--border)]",
    primaryText: isDark ? "text-[var(--foreground)]/90" : "text-[var(--foreground)]/86",
    secondaryText: isDark ? "text-[var(--foreground)]/38" : "text-[var(--foreground)]/60",
    mutedSurface: isDark ? "bg-[var(--surface-2)]" : "bg-[var(--surface-3)]",
    popover: isDark ? "bg-[var(--card)] text-[var(--foreground)]" : "bg-[var(--card)] text-[var(--foreground)]",
    accent: isDark ? "text-[var(--primary)]" : "text-[var(--primary)]",
    accentBg: isDark ? "bg-[var(--primary)]/12" : "bg-[var(--primary)]/14",
    accentBorder: isDark ? "border-[var(--primary)]/24" : "border-[var(--primary)]/22",
    checkboxAccent: isDark ? "var(--primary)" : "var(--primary)",
  };
}

export function getBjorkSignalPalette(
  tone: "green" | "red" | "orange" | "neutral",
  isDark: boolean
) {
  const palettes = {
    green: {
      bgColor: isDark ? "bg-brand-3/18" : "bg-[var(--surface-3)]",
      borderColor: isDark ? "border-brand-3/28" : "border-[var(--border)]",
      textColor: isDark ? "text-brand-3" : "text-brand-3",
      dotColor: isDark ? "bg-brand-3" : "bg-brand-3",
      color: isDark ? "var(--brand-3)" : "var(--brand-3)",
    },
    red: {
      bgColor: isDark ? "bg-destructive/18" : "bg-[var(--surface-3)]",
      borderColor: isDark ? "border-[var(--primary)]/28" : "border-destructive",
      textColor: isDark ? "text-[var(--primary)]" : "text-[var(--primary)]",
      dotColor: isDark ? "bg-[var(--primary)]" : "bg-[var(--primary)]",
      color: isDark ? "var(--destructive)" : "var(--destructive)",
    },
    orange: {
      bgColor: isDark ? "bg-[var(--primary)]/14" : "bg-[var(--muted-foreground)]",
      borderColor: isDark ? "border-[var(--primary)]/28" : "border-primary",
      textColor: isDark ? "text-[var(--primary)]" : "text-[var(--primary)]",
      dotColor: isDark ? "bg-[var(--primary)]" : "bg-[var(--primary)]",
      color: isDark ? "var(--primary)" : "var(--primary)",
    },
    neutral: {
      bgColor: isDark ? "bg-[var(--surface-3)]/8" : "bg-[var(--muted-foreground)]",
      borderColor: isDark ? "border-[var(--border)]/14" : "border-[var(--border)]",
      textColor: isDark ? "text-[var(--foreground)]/58" : "text-[var(--foreground)]/60",
      dotColor: isDark ? "bg-[var(--surface-3)]/45" : "bg-[var(--surface-2)]/42",
      color: isDark ? "#a3a3a3" : "#706b62",
    },
  } as const;

  return palettes[tone];
}
