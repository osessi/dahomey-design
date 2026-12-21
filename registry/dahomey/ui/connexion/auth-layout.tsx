"use client";

/*
 * The frame of every sign-in screen. Split: a panel of particle islands with your brand at
 * the top and one sentence at the bottom, the form beside it. Centred: the islands fill the
 * whole background and the form sits on a card in the middle. The layout follows its own
 * width (container queries), so it works full page or inside a box: below 768 px the panel
 * steps aside and the brand moves above the form.
 *
 * Typing in the form makes the dots shiver; a screen that sends its form makes them pulse,
 * and a wizard moving to its next step sends them to another archipelago (useAuthPulse).
 */
import * as React from "react";
import { cn } from "@/lib/utils";
import {
  AuthHeadingContext,
  AuthPulseContext,
  type AuthPulse,
} from "./auth-core";
import { ParticleField, type ParticleFieldProps } from "./particle-field";
import { bumpFromKey, pulseImpulse } from "./particle-core";

export type AuthLayoutProps = {
  /** Panel beside the form, or islands behind a centred card. */
  variant?: "split" | "centered";
  /** Split: the side of the particle panel. */
  side?: "start" | "end";
  /** Your logo or name: top of the panel, and above the form on narrow screens. */
  brand?: React.ReactNode;
  /** A short line above the statement. */
  eyebrow?: React.ReactNode;
  /** One sentence at the bottom of the panel (split) or under the card (centred). */
  statement?: React.ReactNode;
  /** Under the form: terms, privacy, help. */
  footer?: React.ReactNode;
  /** The particle field's settings (seed, islands, density, src, tone, accent, opacity…). */
  field?: Omit<ParticleFieldProps, "impulse" | "className">;
  /** The level of the screens' titles: h2 when the page around already has its h1. */
  headingLevel?: "h1" | "h2";
  /** Fill the viewport, or the parent box (give it a height). */
  fill?: "screen" | "parent";
  className?: string;
  children: React.ReactNode;
};

/** The soft edge of the islands: a mask, so the dots fade into the panel instead of being cut. */
const FADE: React.CSSProperties = {
  maskImage:
    "radial-gradient(ellipse 100% 100% at 50% 50%, #000 72%, transparent 100%)",
  WebkitMaskImage:
    "radial-gradient(ellipse 100% 100% at 50% 50%, #000 72%, transparent 100%)",
};

export function AuthLayout({
  variant = "split",
  side = "start",
  brand,
  eyebrow,
  statement,
  footer,
  field,
  fill = "screen",
  headingLevel = "h1",
  className,
  children,
}: AuthLayoutProps) {
  const impulse = React.useRef(0);
  const [step, setStep] = React.useState(0);
  const seed = (field?.seed ?? 7) + step * 13;
  const pulse = React.useMemo<AuthPulse>(
    () => ({ pulse: () => pulseImpulse(impulse), travel: setStep }),
    [],
  );
  const onKeyDown = (e: React.KeyboardEvent) => bumpFromKey(impulse, e);
  const particles = <ParticleField {...field} seed={seed} impulse={impulse} />;
  const height = fill === "screen" ? "min-h-svh" : "h-full min-h-0";

  if (variant === "centered") {
    return (
      <AuthPulseContext.Provider value={pulse}>
        <AuthHeadingContext.Provider value={headingLevel}>
          <div
            data-slot="auth-layout"
            data-variant="centered"
            className={cn(
              "@container relative isolate flex flex-col overflow-hidden bg-background",
              height,
              className,
            )}
          >
            <div className="absolute inset-0 -z-10" style={FADE}>
              <ParticleField {...field} clearCenter={field?.clearCenter ?? 250} seed={seed} impulse={impulse} />
            </div>
            <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-10 @md:px-6">
              {brand && <div className="flex justify-center">{brand}</div>}
              <div
                className="w-full max-w-[440px] rounded-xl bg-card p-6 @md:p-8"
                onKeyDown={onKeyDown}
              >
                {children}
              </div>
              {(statement || footer) && (
                <div className="grid max-w-[440px] gap-3 text-center text-[13px] text-muted-foreground">
                  {statement && <p className="text-pretty">{statement}</p>}
                  {footer}
                </div>
              )}
            </div>
          </div>
        </AuthHeadingContext.Provider>
      </AuthPulseContext.Provider>
    );
  }

  return (
    <AuthPulseContext.Provider value={pulse}>
      <AuthHeadingContext.Provider value={headingLevel}>
        <div
          data-slot="auth-layout"
          data-variant="split"
          className={cn("@container bg-background", height, className)}
        >
          <div
            className={cn(
              "grid h-full min-h-[inherit] grid-cols-1 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,520px)]",
              side === "end" &&
                "@3xl:grid-cols-[minmax(0,520px)_minmax(0,1fr)]",
            )}
          >
            <div
              className={cn(
                "relative hidden min-h-0 flex-col gap-6 overflow-hidden bg-card p-10 @3xl:flex @5xl:p-12",
                side === "end" && "@3xl:order-2",
              )}
            >
              <div className="w-fit">{brand}</div>
              {/* The islands take the space between the brand and the statement: never under the text. */}
              <div className="relative min-h-[240px] flex-1" style={FADE}>
                <div className="absolute inset-0">{particles}</div>
              </div>
              {(eyebrow || statement) && (
                <div className="max-w-[26rem]">
                  {eyebrow && (
                    <p className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
                      {eyebrow}
                    </p>
                  )}
                  {statement && (
                    <p className="mt-3 text-[17px] leading-relaxed text-pretty text-foreground">
                      {statement}
                    </p>
                  )}
                </div>
              )}
            </div>
            <div
              className="flex min-w-0 flex-col overflow-y-auto px-5 py-8 @md:px-10 @3xl:px-12"
              onKeyDown={onKeyDown}
            >
              {brand && <div className="mb-8 @3xl:hidden">{brand}</div>}
              <div className="mx-auto my-auto w-full max-w-[400px]">
                {children}
              </div>
              {footer && (
                <div className="mx-auto mt-10 w-full max-w-[400px] text-[12px] text-muted-foreground">
                  {footer}
                </div>
              )}
            </div>
          </div>
        </div>
      </AuthHeadingContext.Provider>
    </AuthPulseContext.Provider>
  );
}
