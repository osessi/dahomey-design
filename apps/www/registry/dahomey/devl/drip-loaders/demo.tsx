/**
 * Drip Loaders, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DripLoader, type DripLoaderVariant } from "./drip-loaders";

const tiles: { variant: DripLoaderVariant; title: string; note: string; tone: string }[] = [
  { variant: "spin", title: "Spin", note: "Drops fan out, run back", tone: "text-foreground" },
  { variant: "drip", title: "Drip", note: "Swell, let go, land", tone: "text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]" },
  { variant: "split", title: "Split", note: "One dot, two ways apart", tone: "text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]" },
];

export default function DripLoadersDemo() {
  return (
    <div className="grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-3">
      {tiles.map((t) => (
        <div
          className="flex items-center gap-4 rounded-xl bg-card p-4 sm:flex-col sm:px-3 sm:pt-6 sm:pb-4"
          key={t.variant}
        >
          <DripLoader className={t.tone} label={`${t.title} loader`} size={56} variant={t.variant} />
          <div className="flex flex-col gap-0.5 sm:items-center sm:text-center">
            <span className="font-medium text-sm">{t.title}</span>
            <span className="text-muted-foreground text-xs">{t.note}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
