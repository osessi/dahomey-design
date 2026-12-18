"use client";

import * as React from "react";
import { SIGN_DEMOS } from "@/lib/sign/demos";
import { cn } from "@/lib/utils";

/** A live demo, mounted when it comes near the screen (pdf.js and canvases stay asleep until then). */
export function SignStage({ slug, className, minHeight = 420 }: { slug: string; className?: string; minHeight?: number }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [near, setNear] = React.useState(false);
  const Demo = SIGN_DEMOS[slug];

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setNear(true); // eslint-disable-line react-hooks/set-state-in-effect -- no observer: show at once
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} data-testid="sign-stage" data-slug={slug} className={cn("flex w-full justify-center rounded-2xl bg-[var(--panel)] p-3 sm:p-4", className)} style={{ minHeight }}>
      {near && Demo ? <Demo /> : <div className="w-full animate-pulse rounded-xl bg-surface-1 motion-reduce:animate-none" aria-hidden="true" />}
    </div>
  );
}
