"use client";

import * as React from "react";
import { useInView } from "@/components/dahomey/motion/use-in-view";

export default function UseInViewDemo() {
  const target = React.useRef<HTMLDivElement>(null);
  const { seen, visible } = useInView(target, { threshold: 0.6 });
  return (
    <div className="grid w-full max-w-[420px] gap-3">
      <dl className="flex gap-2 font-mono text-[11px]">
        <Flag name="seen" on={seen} />
        <Flag name="visible" on={visible} />
      </dl>
      <div tabIndex={0} aria-label="Zone à faire défiler" className="h-[180px] overflow-y-auto rounded-xl bg-muted p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <p className="text-sm text-muted-foreground">Fais défiler jusqu&apos;au bloc, puis remonte.</p>
        <div className="h-[220px]" />
        <div ref={target} className="flex h-20 items-center justify-center rounded-lg bg-background text-sm font-medium">
          L&apos;élément observé
        </div>
        <div className="h-[160px]" />
      </div>
    </div>
  );
}

function Flag({ name, on }: { name: string; on: boolean }) {
  return (
    <div className="flex items-center gap-1.5 rounded-md bg-muted px-2 py-1">
      <dt>{name}</dt>
      <dd className={on ? "text-primary" : "text-muted-foreground"}>{String(on)}</dd>
    </div>
  );
}
