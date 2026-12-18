"use client";

/**
 * AI Routing Indicator, from Elements (https://www.tryelements.dev).
 * Copyright (c) 2025 Crafter Station. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import {
  ArrowRight,
  Bot,
  CircleDashed,
  Route,
  Sparkles,
  Zap,
} from "lucide-react";

import { cn } from "@/lib/utils";

interface AiRoutingIndicatorProps {
  input: string;
  matchedPattern?: string;
  targetAgent?: string;
  confidence?: number;
  isRouting?: boolean;
  children?: React.ReactNode;
  className?: string;
}

function AiRoutingIndicator({
  input,
  matchedPattern,
  targetAgent,
  confidence,
  isRouting = false,
  children,
  className,
}: AiRoutingIndicatorProps) {
  return (
    <div
      data-slot="ai-routing-indicator"
      data-routing={isRouting}
      className={cn(
        "rounded-lg border bg-card text-card-foreground overflow-hidden transition-all",
        isRouting
          ? "border-brand-2/40 shadow-lg "
          : "border-border",
        className,
      )}
    >
      {children || (
        <>
          <AiRoutingIndicatorHeader isRouting={isRouting} />
          <AiRoutingIndicatorContent
            input={input}
            matchedPattern={matchedPattern}
            targetAgent={targetAgent}
            confidence={confidence}
            isRouting={isRouting}
          />
        </>
      )}
    </div>
  );
}

interface AiRoutingIndicatorHeaderProps {
  isRouting?: boolean;
  children?: React.ReactNode;
  className?: string;
}

function AiRoutingIndicatorHeader({
  isRouting,
  children,
  className,
}: AiRoutingIndicatorHeaderProps) {
  return (
    <div
      data-slot="ai-routing-indicator-header"
      className={cn(
        "flex items-center gap-2 border-b px-4 py-3 transition-colors",
        isRouting
          ? "border-brand-2/25"
          : "border-border",
        className,
      )}
    >
      <div
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-md transition-colors",
          isRouting ? "bg-brand-2/15" : "bg-muted",
        )}
      >
        {isRouting ? (
          <Sparkles className="size-4 text-brand-2 animate-pulse" />
        ) : (
          <Route className="size-4 text-muted-foreground" />
        )}
      </div>
      <div className="flex-1">
        <h3
          className={cn(
            "font-semibold text-sm",
            isRouting && "text-brand-2",
          )}
        >
          {children || "Message Routing"}
          {isRouting && (
            <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-brand-2/15 px-2 py-0.5 text-xs font-medium text-brand-2">
              Routing...
            </span>
          )}
        </h3>
      </div>
    </div>
  );
}

interface AiRoutingIndicatorContentProps {
  input: string;
  matchedPattern?: string;
  targetAgent?: string;
  confidence?: number;
  isRouting?: boolean;
  className?: string;
}

function AiRoutingIndicatorContent({
  input,
  matchedPattern,
  targetAgent,
  confidence,
  isRouting,
  className,
}: AiRoutingIndicatorContentProps) {
  return (
    <div
      data-slot="ai-routing-indicator-content"
      className={cn(
        "p-4 space-y-4 relative",
        isRouting && "overflow-hidden",
        className,
      )}
    >
      {isRouting && (
        <div className="pointer-events-none absolute inset-0 animate-shimmer" />
      )}
      <AiRoutingInput input={input} matchedPattern={matchedPattern} />
      {(matchedPattern || targetAgent || isRouting) && (
        <AiRoutingFlow
          matchedPattern={matchedPattern}
          targetAgent={targetAgent}
          confidence={confidence}
          isRouting={isRouting}
        />
      )}
    </div>
  );
}

interface AiRoutingInputProps {
  input: string;
  matchedPattern?: string;
  className?: string;
}

function AiRoutingInput({
  input,
  matchedPattern,
  className,
}: AiRoutingInputProps) {
  const highlightedText = React.useMemo(() => {
    if (!matchedPattern || !input) return null;

    try {
      const regex = new RegExp(`(${matchedPattern})`, "gi");
      const parts = input.split(regex);

      return parts.map((part, index) => {
        const isMatch = regex.test(part);
        regex.lastIndex = 0;
        return isMatch ? (
          <mark
            key={index}
            className="bg-brand-2/25 text-brand-2 rounded px-0.5"
          >
            {part}
          </mark>
        ) : (
          <span key={index}>{part}</span>
        );
      });
    } catch {
      return null;
    }
  }, [input, matchedPattern]);

  return (
    <div data-slot="ai-routing-input" className={cn("space-y-1.5", className)}>
      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
        Input
      </span>
      <div className="rounded-md bg-muted/50 p-3 text-sm">
        {highlightedText || input}
      </div>
    </div>
  );
}

interface AiRoutingFlowProps {
  matchedPattern?: string;
  targetAgent?: string;
  confidence?: number;
  isRouting?: boolean;
  className?: string;
}

function AiRoutingFlow({
  matchedPattern,
  targetAgent,
  confidence,
  isRouting,
  className,
}: AiRoutingFlowProps) {
  return (
    <div
      data-slot="ai-routing-flow"
      className={cn("flex items-center gap-3", className)}
    >
      {matchedPattern && (
        <div className="flex-1 min-w-0">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-1.5">
            Pattern
          </span>
          <div className="inline-flex items-center gap-1.5 rounded-md bg-primary/15 px-2.5 py-1.5 text-xs font-mono text-primary">
            <Zap className="size-3" />
            {matchedPattern}
          </div>
        </div>
      )}

      {(matchedPattern || isRouting) && (targetAgent || isRouting) && (
        <div className="flex items-center justify-center py-4">
          <div
            className={cn(
              "relative flex items-center",
              isRouting && "animate-pulse",
            )}
          >
            <div
              className={cn(
                "h-0.5 w-8 rounded-full",
                isRouting
                  ? "bg-brand-2/70"
                  : "bg-muted-foreground/30",
              )}
            />
            <ArrowRight
              className={cn(
                "size-4 -ml-1",
                isRouting
                  ? "text-brand-2"
                  : "text-muted-foreground/50",
              )}
            />
          </div>
        </div>
      )}

      {(targetAgent || isRouting) && (
        <div className="flex-1 min-w-0">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-1.5">
            Target Agent
          </span>
          {isRouting && !targetAgent ? (
            <div className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
              <CircleDashed className="size-3.5 animate-spin" />
              Determining...
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-md bg-brand-3/15 px-2.5 py-1.5 text-xs font-medium text-brand-3">
              <Bot className="size-3.5" />
              {targetAgent}
              {confidence !== undefined && (
                <span className="ml-1 rounded bg-brand-3/25 px-1 py-0.5 text-[10px] font-mono">
                  {Math.round(confidence * 100)}%
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface AiRoutingIndicatorEmptyProps {
  children?: React.ReactNode;
  className?: string;
}

function AiRoutingIndicatorEmpty({
  children,
  className,
}: AiRoutingIndicatorEmptyProps) {
  return (
    <div
      data-slot="ai-routing-indicator-empty"
      className={cn(
        "flex flex-col items-center justify-center py-8 text-center",
        className,
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-muted mb-3">
        <Route className="size-6 text-muted-foreground" />
      </div>
      <p className="text-sm text-muted-foreground">
        {children || "No routing information"}
      </p>
    </div>
  );
}

interface AiRoutingMatchProps {
  pattern: string;
  text: string;
  className?: string;
}

function AiRoutingMatch({ pattern, text, className }: AiRoutingMatchProps) {
  return (
    <div
      data-slot="ai-routing-match"
      className={cn(
        "flex items-center gap-2 rounded-md bg-muted/50 px-2.5 py-1.5 text-xs",
        className,
      )}
    >
      <span className="font-mono text-primary">
        {pattern}
      </span>
      <ArrowRight className="size-3 text-muted-foreground" />
      <span className="text-muted-foreground">{text}</span>
    </div>
  );
}

export {
  AiRoutingIndicator,
  AiRoutingIndicatorHeader,
  AiRoutingIndicatorContent,
  AiRoutingInput,
  AiRoutingFlow,
  AiRoutingIndicatorEmpty,
  AiRoutingMatch,
};
export type { AiRoutingIndicatorProps };
