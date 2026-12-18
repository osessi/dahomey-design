/**
 * Responsive Hint, from GooseUI (https://gooseui.pro).
 * Copyright (c) 2024 GooseUI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { Locale } from "./kit/locale"
import { ResponsiveHint } from "../ui/responsive-hint"

type DemoProps = { locale: Locale }

function Info() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  )
}

export function ResponsiveHintDemo({ locale }: DemoProps) {
  return (
    <div className="w-full max-w-sm rounded-lg bg-background p-5 text-sm">
      <div className="flex items-center justify-between border-b pb-3">
        <span className="flex items-center gap-1.5">
          {"Shipping"}
          <ResponsiveHint
            title={"How shipping is calculated"}
          >
            {"The price depends on parcel weight and distance. Orders over 50 units ship free."}
          </ResponsiveHint>
        </span>
        <span className="font-medium">4.90</span>
      </div>
      <div className="flex items-center justify-between pt-3">
        <span className="flex items-center gap-1.5">
          {"Service fee"}
          <ResponsiveHint>
            {"Covers card processing and support."}
          </ResponsiveHint>
        </span>
        <span className="font-medium">0.99</span>
      </div>
    </div>
  )
}

export function ResponsiveHintSheetDemo({ locale }: DemoProps) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {"Press the icon"}
      <ResponsiveHint
        mode="sheet"
        title={"Returns"}
      >
        {"You can return the item within 30 days. Keep the box and the receipt."}
      </ResponsiveHint>
    </div>
  )
}

export function ResponsiveHintIconDemo({ locale }: DemoProps) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {"Hint on the right"}
      <ResponsiveHint
        side="right"
        icon={<Info />}
        breakpoint={1024}
      >
        {"Below 1024px this becomes a sheet."}
      </ResponsiveHint>
    </div>
  )
}
