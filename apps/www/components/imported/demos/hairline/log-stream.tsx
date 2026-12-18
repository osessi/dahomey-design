"use client";

/**
 * Log stream demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: a simulated tail, a new line every second or so.
import { LogStream, type LogLine } from "@/registry/dahomey/hairline/log-stream";

const SAMPLE: Omit<LogLine, "id" | "at">[] = [
  { level: "info", source: "api", message: "GET /v1/orders 200 in 42 ms" },
  { level: "debug", source: "worker", message: "job invoice.render picked up", data: { attempt: 1 } },
  { level: "info", source: "api", message: "POST /v1/payments 201 in 118 ms" },
  { level: "warn", source: "cron", message: "sync.exchange-rates took 4.2 s (budget 3 s)" },
  { level: "info", source: "worker", message: "email.receipt sent", data: { to: "a***@nokoue.dev" } },
  { level: "error", source: "api", message: "POST /v1/webhooks 502: upstream timed out", data: { upstream: "payments", timeout: "10 s" } },
  { level: "info", source: "api", message: "GET /v1/health 200 in 3 ms" },
];

let n = 0;
const line = (i: number, at = Date.now()): LogLine => ({ id: `l${n++}`, at, ...SAMPLE[i % SAMPLE.length] });

export default function Demo() {
  return (
    <div className="w-[560px] max-w-full">
      <LogStream
        height={300}
        defaultValue={Array.from({ length: 6 }, (_, i) => line(i, Date.now() - (6 - i) * 1400))}
        subscribe={(push) => {
          let i = 6;
          const t = setInterval(() => push(line(i++)), 1100);
          return () => clearInterval(t);
        }}
      />
    </div>
  );
}
