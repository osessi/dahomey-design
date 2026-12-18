"use client";

/**
 * Booking Card, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BookingCard } from "../blocks/BookingCardBlock";
import { GlassBackdrop } from "../blocks/GlassPanelBlock";
import { cn } from "@/lib/utils";

const SLOTS = [
  { label: "09:00" },
  { label: "10:00" },
  { label: "11:00", taken: true },
  { label: "13:00" },
  { label: "14:00" },
  { label: "15:00" },
  { label: "16:00", taken: true },
  { label: "18:00" },
  { label: "19:00" },
];

function Card({ className }: { className?: string }) {
  return (
    <BookingCard
      className={cn("p-6 sm:p-7", className)}
      onBook={() => new Promise((resolve) => setTimeout(resolve, 900))}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight">Book Appointment</h2>
        <BookingCard.Month />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Choose a day and time that works for you.
      </p>
      <BookingCard.Days className="-mx-1 mt-5" unavailable={(d) => d.getDay() === 0} />
      <BookingCard.Times slots={SLOTS} />
      <BookingCard.Submit className="mt-6">Book appointment</BookingCard.Submit>
      <BookingCard.Confirmation
        title="Appointment confirmed"
        description="Your appointment is booked, and a confirmation is on its way to your inbox. Please arrive 10 minutes early."
      />
    </BookingCard>
  );
}

export default function BookingCardDemo({
  surface = "card",
}: {
  /** The panel the card sits in: a plain card on a soft wrapper, or liquid-glass refraction. */
  surface?: "card" | "liquid-glass";
}) {
  if (surface === "liquid-glass") {
    return (
      <GlassBackdrop variant="liquid-glass" className="w-full max-w-full h-auto min-h-0 lg:h-full lg:min-h-[560px] rounded-[var(--radius-3xl,2rem)]">
        <Card className="col-span-full" />
      </GlassBackdrop>
    );
  }

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-xl p-4 sm:p-6 md:p-8">
      <div className="rounded-[1.75rem] bg-card text-card-foreground ring-1 ring-[#F7F7F6] dark:ring-border/60">
        <Card />
      </div>
      </div>
    </div>
  );
}
