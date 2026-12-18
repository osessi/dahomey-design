"use client";

import { useRef, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { Odometer } from "@/components/dahomey/motion/odometer";
import { useInView } from "@/components/dahomey/motion/use-in-view";
import { useFormat } from "@/components/chrome/use-format";

/* ---------- Hero telemetry strip: real counts on rollers, what each one means, a ruler that fills ---------- */

export type TelemetryCell = { label: string; value: number; detail: string; prefix?: string; suffix?: string; fill: number };

export function Telemetry({ cells }: { cells: TelemetryCell[] }) {
  const { tag } = useFormat();
  const ref = useRef<HTMLDListElement>(null);
  const { seen } = useInView(ref, { threshold: 0.3 });
  return (
    <dl ref={ref} className="grid grid-cols-2 border-t border-[var(--tk-line)] lg:grid-cols-4">
      {cells.map((c, i) => (
        <div
          key={c.label}
          className={cn(
            "flex flex-col gap-2 px-5 py-5 sm:px-7",
            i > 0 && "lg:border-l",
            i % 2 === 1 && "max-lg:border-l",
            i > 1 && "max-lg:border-t",
            "border-[var(--tk-line)]",
          )}
        >
          <dt className="flex items-center gap-2 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
            <span aria-hidden="true" className={cn("size-1.5 rotate-45", i === 0 ? "bg-primary" : "bg-[var(--tk-rule)]")} />
            {c.label}
          </dt>
          <dd className="dd-title text-[40px] leading-none text-foreground max-sm:text-[30px]">
            <Odometer value={c.value} locale={tag} prefix={c.prefix || undefined} suffix={c.suffix || undefined} />
          </dd>
          <dd className="text-[13.5px] leading-snug text-foreground/65 max-sm:text-[12.5px]">{c.detail}</dd>
          <dd aria-hidden="true" className="dd-ruler mt-1">
            <i style={{ "--fill": seen ? `${c.fill}%` : "0%", transitionDelay: `${i * 120}ms` } as CSSProperties} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
