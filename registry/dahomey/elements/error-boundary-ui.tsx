"use client";

/**
 * Error Boundary UI, from Elements (https://www.tryelements.dev).
 * Copyright (c) 2025 Crafter Station. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Copy,
  RefreshCw,
} from "lucide-react";

import { cn } from "@/lib/utils";

interface ErrorBoundaryUiProps {
  error: Error;
  resetError?: () => void;
  componentStack?: string | null;
  isDev?: boolean;
  className?: string;
}

function parseStackTrace(
  stack: string,
): { file: string; line: string; column: string; fn: string }[] {
  const lines = stack.split("\n").slice(1);
  return lines
    .map((line) => {
      const match =
        line.match(/at\s+(.+?)\s+\((.+?):(\d+):(\d+)\)/) ||
        line.match(/at\s+(.+?):(\d+):(\d+)/);
      if (match) {
        if (match.length === 5) {
          return {
            fn: match[1],
            file: match[2],
            line: match[3],
            column: match[4],
          };
        }
        return {
          fn: "anonymous",
          file: match[1],
          line: match[2],
          column: match[3],
        };
      }
      return null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
}

export function ErrorBoundaryUi({
  error,
  resetError,
  componentStack,
  isDev = process.env.NODE_ENV === "development",
  className,
}: ErrorBoundaryUiProps) {
  const [showStack, setShowStack] = React.useState(isDev);
  const [showComponentStack, setShowComponentStack] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const stackFrames = React.useMemo(
    () => (error.stack ? parseStackTrace(error.stack) : []),
    [error.stack],
  );

  const handleCopy = React.useCallback(async () => {
    const errorText = [
      `Error: ${error.message}`,
      "",
      "Stack Trace:",
      error.stack,
      componentStack ? `\nComponent Stack:\n${componentStack}` : "",
    ].join("\n");

    await navigator.clipboard.writeText(errorText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [error.message, error.stack, componentStack]);

  const handleToggleStack = React.useCallback(() => {
    setShowStack((prev) => !prev);
  }, []);

  const handleToggleComponentStack = React.useCallback(() => {
    setShowComponentStack((prev) => !prev);
  }, []);

  return (
    <div
      data-slot="error-boundary-ui"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      className={cn(
        "rounded-lg border border-destructive/25 bg-destructive/10 overflow-hidden",
        className,
      )}
    >
      <div className="flex items-start gap-3 p-4">
        <div className="shrink-0 mt-0.5">
          <AlertTriangle className="w-5 h-5 text-destructive" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-destructive">
            {isDev ? error.name || "Error" : "Something went wrong"}
          </h3>
          <p className="mt-1 text-sm text-destructive break-words">
            {isDev
              ? error.message
              : "An unexpected error occurred. Please try again."}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 px-4 pb-4">
        {resetError && (
          <button
            type="button"
            onClick={resetError}
            aria-label="Try again"
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium bg-destructive/15 text-destructive rounded hover:bg-destructive/25 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Try again
          </button>
        )}
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Copied to clipboard" : "Copy error details"}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium bg-destructive/15 text-destructive rounded hover:bg-destructive/25 transition-colors"
        >
          <Copy className="w-3.5 h-3.5" />
          {copied ? "Copied!" : "Copy error"}
        </button>
      </div>

      {isDev && error.stack && (
        <div className="border-t border-destructive/25">
          <button
            type="button"
            onClick={handleToggleStack}
            aria-expanded={showStack}
            aria-controls="stack-trace-content"
            aria-label="Toggle stack trace"
            className="w-full flex items-center justify-between px-4 py-2 text-sm text-destructive hover:bg-destructive/15 transition-colors"
          >
            <span className="font-medium">Stack Trace</span>
            {showStack ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          {showStack && (
            <div
              id="stack-trace-content"
              className="px-4 pb-4 overflow-auto"
              aria-label="Error stack trace"
            >
              <div className="font-mono text-xs space-y-1">
                {stackFrames.map((frame, idx) => (
                  <div
                    key={idx}
                    className="flex gap-2 text-destructive"
                  >
                    <span className="text-destructive/70 shrink-0">
                      at
                    </span>
                    <span className="text-destructive">
                      {frame.fn}
                    </span>
                    <span className="text-destructive truncate">
                      ({frame.file}:{frame.line}:{frame.column})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {isDev && componentStack && (
        <div className="border-t border-destructive/25">
          <button
            type="button"
            onClick={handleToggleComponentStack}
            aria-expanded={showComponentStack}
            aria-controls="component-stack-content"
            aria-label="Toggle component stack"
            className="w-full flex items-center justify-between px-4 py-2 text-sm text-destructive hover:bg-destructive/15 transition-colors"
          >
            <span className="font-medium">Component Stack</span>
            {showComponentStack ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          {showComponentStack && (
            <div
              id="component-stack-content"
              className="px-4 pb-4 overflow-auto"
              aria-label="Component stack trace"
            >
              <pre className="font-mono text-xs text-destructive whitespace-pre-wrap">
                {componentStack}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export type { ErrorBoundaryUiProps };
