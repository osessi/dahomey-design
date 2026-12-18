"use client";

import * as React from "react";
import { MOTION_DEMOS } from "@/lib/motion/demos";
import { cn } from "@/lib/utils";

/**
 * A live demo on its stage, with a replay button: replaying mounts the demo again, so
 * entrances, counters and sequences play from the start.
 */
export function MoStage({ slug, title, className, large = false }: { slug: string; title: string; className?: string; large?: boolean }) {
  const [run, setRun] = React.useState(0);
  const Demo = MOTION_DEMOS[slug];
  return (
    <div
      data-testid="mo-stage"
      data-slug={slug}
      data-run={run}
      className={cn(
        "relative flex justify-center overflow-hidden rounded-lg bg-background [align-items:safe_center]",
        large ? "min-h-[360px] px-5 py-12 sm:min-h-[420px] sm:px-10" : "h-[300px] px-5 pt-11 pb-7",
        className,
      )}
    >
      <div key={run} className="flex w-full items-center justify-center">
        {Demo ? <Demo /> : null}
      </div>
      <button
        type="button"
        onClick={() => setRun((r) => r + 1)}
        aria-label={`Rejouer : ${title}`}
        title="Rejouer"
        data-testid="mo-replay"
        className="absolute top-2 right-2 inline-flex size-[30px] items-center justify-center rounded-md text-(--faint) transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 12a8 8 0 1 0 2.4-5.7" />
          <path d="M4 4v4.5h4.5" />
        </svg>
      </button>
    </div>
  );
}
