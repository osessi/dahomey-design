/**
 * Reaction Picker, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ReactionPicker } from "./reaction-picker";

export default function ReactionPickerDemo() {
  return (
    <div className="w-full max-w-[400px] rounded-xl bg-card p-4 pt-5">
      <div className="flex gap-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-destructive/15 font-medium text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))] text-xs">
          AR
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="font-medium text-sm">Ana Ruiz</span>
            <span className="text-muted-foreground text-xs">4:52 PM</span>
          </div>
          <p className="mt-0.5 text-pretty text-sm leading-relaxed">
            The new onboarding flow is live for everyone. Sign-ups to first project went from 4 minutes to under 90 seconds.
          </p>
          <ReactionPicker
            className="mt-2.5"
            reactions={[
              { emoji: "🎉", count: 6, mine: false },
              { emoji: "❤️", count: 3, mine: true },
              { emoji: "🙏", count: 1 },
            ]}
          />
        </div>
      </div>
      <p className="mt-3 border-t pt-3 text-muted-foreground text-xs">Tap the face to open, or hold it and slide to an emoji.</p>
    </div>
  );
}
