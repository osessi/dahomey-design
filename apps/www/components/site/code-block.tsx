"use client";

import { useRef, type ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";

/** A highlighted code block with its file name (if any) and a copy button. */
export function CodeBlock({ title, className, children, ...props }: ComponentProps<"pre"> & { title?: string }) {
  const ref = useRef<HTMLPreElement>(null);

  return (
    <figure className="not-prose overflow-hidden rounded-[14px] bg-surface-1">
      <div className="flex h-11 items-center gap-2 px-4">
        <span className="font-mono text-xs text-[var(--faint)]">{title ?? "Terminal"}</span>
        <CopyButton text={() => ref.current?.textContent ?? ""} label="Copier le code" className="ml-auto h-7" />
      </div>
      <pre
        ref={ref}
        {...props}
        className={cn(
          "mx-2 mb-2 overflow-x-auto rounded-[10px] bg-surface-2 px-5 py-4 font-mono text-[13px] leading-[1.7] text-foreground",
          className,
        )}
      >
        {children}
      </pre>
    </figure>
  );
}
