"use client";

/**
 * Raisonnement repliable, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Brain as BrainIcon, CircleAlert as WarningCircleIcon } from "lucide-react";
import { Rosette as CheckCircleIcon } from "../kit/rosette";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { composeRenderProps } from "react-aria-components";
import { cn } from "./utils";
import { CollapsiblePanel } from "./collapsible-panel";
import { Disclosure, DisclosureHeader } from "./disclosure";
import { TextShimmer } from "./text-shimmer";

export type ReasoningStatus = "thinking" | "complete" | "error";

interface ReasoningContextValue {
  status: ReasoningStatus;
  seconds: number;
}

function formatSeconds(seconds: number) {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest === 0 ? `${minutes}m` : `${minutes}m ${rest}s`;
}

function statusText(status: ReasoningStatus, seconds: number) {
  if (status === "error") return "Reasoning failed";
  const verb = status === "thinking" ? "Thinking" : "Thought";
  return seconds > 0 ? `${verb} for ${formatSeconds(seconds)}` : verb;
}

const ReasoningContext = createContext<ReasoningContextValue | null>(null);

function useReasoningContext() {
  const context = useContext(ReasoningContext);
  if (!context)
    throw new Error(
      "Reasoning parts must render inside a Reasoning. Use the parts as the children of Reasoning.",
    );
  return context;
}

export interface ReasoningProps
  extends Omit<ComponentProps<typeof Disclosure>, "children" | "className"> {
  status: ReasoningStatus;
  duration?: number;
  autoCollapse?: boolean;
  className?: ComponentProps<typeof Disclosure>["className"];
  children?: ReactNode;
}

export function Reasoning({
  status,
  duration,
  autoCollapse = false,
  defaultExpanded,
  isExpanded,
  onExpandedChange,
  className,
  children,
  ...props
}: ReasoningProps) {
  const [elapsed, setElapsed] = useState(0);
  const [internalExpanded, setInternalExpanded] = useState(
    defaultExpanded ?? status === "thinking",
  );
  const expanded = isExpanded ?? internalExpanded;

  useEffect(() => {
    if (status !== "thinking" || duration !== undefined) return;
    // Restarting the timer resets the displayed seconds for the new run.
    // react-doctor-disable-next-line react-hooks-js/set-state-in-effect
    setElapsed(0);
    const startedAt = Date.now();
    const id = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [status, duration]);

  const previousStatusRef = useRef(status);

  useEffect(() => {
    const previous = previousStatusRef.current;
    previousStatusRef.current = status;
    if (!autoCollapse || isExpanded !== undefined || previous === status)
      return;
    setInternalExpanded(status === "thinking");
  }, [status, autoCollapse, isExpanded]);

  const seconds = duration ?? elapsed;

  return (
    <ReasoningContext value={{ status, seconds }}>
      <Disclosure
        {...props}
        isExpanded={expanded}
        onExpandedChange={(next) => {
          if (isExpanded === undefined) setInternalExpanded(next);
          onExpandedChange?.(next);
        }}
        data-slot="reasoning"
        data-status={status}
        className={composeRenderProps(className, (className) =>
          cn("rounded-none border-0 bg-transparent", className),
        )}
      >
        <output className="sr-only" aria-live="polite" aria-atomic="true">
          {status === "thinking" ? "" : statusText(status, seconds)}
        </output>
        {children ?? (
          <>
            <ReasoningTrigger />
            <ReasoningPanel />
          </>
        )}
      </Disclosure>
    </ReasoningContext>
  );
}

export interface ReasoningTriggerProps
  extends Omit<ComponentProps<typeof DisclosureHeader>, "children"> {
  className?: string;
}

export function ReasoningTrigger({
  className,
  ...props
}: ReasoningTriggerProps) {
  const { status, seconds } = useReasoningContext();
  const thinking = status === "thinking";
  return (
    <DisclosureHeader
      {...props}
      data-slot="reasoning-trigger"
      className={cn(
        "-ms-2 min-h-9 w-fit justify-start gap-1.5 rounded-md px-2 py-1.5 text-muted-foreground hover:bg-transparent hover:text-foreground pointer-coarse:min-h-11 aria-expanded:rounded-md",
        className,
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className="grid shrink-0 place-items-center *:col-start-1 *:row-start-1"
        >
          <BrainIcon
            size={16}
            data-slot="reasoning-icon"
            data-active={status === "thinking" || undefined}
            className="transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] data-active:opacity-100 motion-reduce:transition-none not-data-active:scale-75 not-data-active:opacity-0"
          />
          <CheckCircleIcon
            size={16}
            data-slot="reasoning-icon"
            data-active={status === "complete" || undefined}
            className="transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] data-active:opacity-100 motion-reduce:transition-none not-data-active:scale-75 not-data-active:opacity-0"
          />
          <WarningCircleIcon
            size={16}
            data-slot="reasoning-icon"
            data-active={status === "error" || undefined}
            className="text-destructive transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] data-active:opacity-100 motion-reduce:transition-none not-data-active:scale-75 not-data-active:opacity-0"
          />
        </span>
        <span className="min-w-0 font-normal tabular-nums">
          {thinking ? (
            <TextShimmer>Thinking</TextShimmer>
          ) : (
            statusText(status, seconds)
          )}
          {thinking && seconds > 0 && (
            <span aria-hidden="true"> for {formatSeconds(seconds)}</span>
          )}
        </span>
      </span>
    </DisclosureHeader>
  );
}

export interface ReasoningPanelProps
  extends Omit<ComponentProps<typeof CollapsiblePanel>, "children"> {
  scrollable?: boolean;
  autoScroll?: boolean;
  children?: ReactNode;
}

export function ReasoningPanel({
  className,
  children,
  scrollable = false,
  autoScroll = true,
  ...props
}: ReasoningPanelProps) {
  const { status } = useReasoningContext();
  const contentRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const thinking = status === "thinking";
  const thinkingRef = useRef(thinking);

  useLayoutEffect(() => {
    thinkingRef.current = thinking;
  });

  useEffect(() => {
    const element = contentRef.current;
    const body = bodyRef.current;
    if (!element || !body || !scrollable || !autoScroll) return;
    let pinned = true;
    const handleScroll = () => {
      pinned =
        element.scrollHeight - element.scrollTop - element.clientHeight < 8;
    };
    const observer = new ResizeObserver(() => {
      if (thinkingRef.current && pinned)
        element.scrollTop = element.scrollHeight;
    });
    element.addEventListener("scroll", handleScroll, { passive: true });
    observer.observe(body);
    return () => {
      element.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, [scrollable, autoScroll]);

  return (
    <CollapsiblePanel
      {...props}
      data-slot="reasoning-panel"
      className={composeRenderProps(className, (className) =>
        cn("text-sm leading-6 text-muted-foreground", className),
      )}
    >
      <div
        ref={contentRef}
        data-slot="reasoning-content"
        tabIndex={scrollable ? 0 : undefined}
        className={cn(
          "ms-1.75 mt-1 border-s border-border ps-4 wrap-anywhere outline-none",
          scrollable &&
            "max-h-64 overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring focus-visible:-outline-offset-2",
        )}
      >
        <div ref={bodyRef}>{children}</div>
      </div>
    </CollapsiblePanel>
  );
}
