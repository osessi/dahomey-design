"use client";

/**
 * Réponse en flux, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CircleStop as StopCircleIcon, CircleAlert as WarningCircleIcon } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useContext,
} from "react";
import { cn } from "./utils";

export type ResponseStatus = "streaming" | "complete" | "stopped" | "error";

interface ResponseContextValue {
  status: ResponseStatus;
}

const ResponseContext = createContext<ResponseContextValue | null>(null);

function useResponseContext() {
  const context = useContext(ResponseContext);
  if (!context)
    throw new Error(
      "Response parts must render inside a Response. Use the parts as the children of Response.",
    );
  return context;
}

const announcements: Record<ResponseStatus, string> = {
  streaming: "",
  complete: "Response complete",
  stopped: "Response stopped",
  error: "Response failed",
};

export interface ResponseProps
  extends Omit<ComponentProps<"article">, "children"> {
  status: ResponseStatus;
  children?: ReactNode;
}

export function Response({
  status,
  children,
  className,
  ...props
}: ResponseProps) {
  return (
    <ResponseContext value={{ status }}>
      <article
        {...props}
        data-slot="response"
        data-status={status}
        className={cn(
          "flex min-w-0 flex-col gap-2 transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:opacity-0 motion-safe:starting:translate-y-1",
          className,
        )}
      >
        <output className="sr-only" aria-live="polite" aria-atomic="true">
          {announcements[status]}
        </output>
        {children}
      </article>
    </ResponseContext>
  );
}

export interface ResponseContentProps extends ComponentProps<"div"> {
  caret?: boolean;
}

export function ResponseContent({
  caret = true,
  className,
  children,
  ...props
}: ResponseContentProps) {
  const { status } = useResponseContext();
  const streaming = status === "streaming";
  return (
    <div
      {...props}
      data-slot="response-content"
      aria-busy={streaming || undefined}
      className={cn(
        "min-h-6 min-w-0 text-sm leading-6 wrap-anywhere",
        className,
      )}
    >
      {children}
      {streaming && caret && (
        <span
          aria-hidden="true"
          data-slot="response-caret"
          className="ms-1 inline-block h-[1.05em] w-[0.45em] translate-y-[0.15em] rounded-xs bg-foreground/70 motion-safe:animate-[caret-breathe_1.1s_ease-in-out_infinite] forced-colors:bg-[CanvasText]"
        />
      )}
    </div>
  );
}

export function ResponseActions({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      {...props}
      data-slot="response-actions"
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-1 transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:opacity-0 motion-safe:starting:translate-y-0.5",
        className,
      )}
    />
  );
}

export function ResponseFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      data-slot="response-footer"
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1",
        className,
      )}
    />
  );
}

export interface ResponseNoticeProps
  extends Omit<ComponentProps<"p">, "children"> {
  children?: ReactNode;
}

export function ResponseNotice({
  children,
  className,
  ...props
}: ResponseNoticeProps) {
  const { status } = useResponseContext();
  if (status === "streaming" || status === "complete") return null;
  return (
    <p
      {...props}
      key={status}
      data-slot="response-notice"
      data-status={status}
      className={cn(
        "flex min-w-0 items-start gap-1.5 text-xs leading-5 text-muted-foreground transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:opacity-0 motion-safe:starting:translate-y-0.5",
        status === "error" && "text-destructive",
        className,
      )}
    >
      {status === "error" ? (
        <WarningCircleIcon
          key="icon"
          size={14}
          aria-hidden="true"
          className="mt-0.75 shrink-0"
        />
      ) : (
        <StopCircleIcon
          key="icon"
          size={14}
          aria-hidden="true"
          className="mt-0.75 shrink-0"
        />
      )}
      <span key="label" className="min-w-0 wrap-anywhere">
        {children ??
          (status === "stopped" ? "Stopped" : "Something went wrong.")}
      </span>
    </p>
  );
}
