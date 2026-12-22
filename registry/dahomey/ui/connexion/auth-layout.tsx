"use client";

/*
 * The frame of every sign-in screen. Split: a panel where dots draw a scene (a lone figure
 * under a beam of light by default), your brand at the top and one sentence at the bottom,
 * the form beside it. Centred: a horizon of dust fills the background and the form sits on a
 * card in the middle, the dots kept clear of the card and its text. The layout follows its own
 * width (container queries), so it works full page or inside a box: below 768 px the panel
 * steps aside and the brand moves above the form.
 *
 * Typing in the form makes the dots shiver; a screen that sends its form makes them pulse.
 * A screen can ask for its own scene (useAuthScene): the dots travel to it, and back when it
 * leaves. `scene="islands"` draws the seeded archipelago instead.
 */
import * as React from "react";
import { cn } from "@/lib/utils";
import {
  AuthHeadingContext,
  AuthPulseContext,
  type AuthPulse,
  type AuthSceneValue,
} from "./auth-core";
import { ParticleField, type ParticleFieldProps } from "./particle-field";
import { bumpFromKey, pulseImpulse, type ParticleScene } from "./particle-core";
import { dustHorizon } from "./scene-dust-horizon";
import { spotlightFigure } from "./scene-spotlight-figure";

export type AuthLayoutProps = {
  /** Panel beside the form, or a scene behind a centred card. */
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
  /**
   * The scene the dots draw: a scene-* module, or any image (data URI, same origin or CORS),
   * or "islands" for the seeded archipelago. A screen inside may show its own for a while.
   * Default: the spotlight figure (split), the dust horizon resting on the bottom (centred).
   */
  scene?: AuthScene;
  /** A word drawn in dots in scenes that have room for one (the spotlight figure, above the halo). */
  text?: string;
  /** The particle field's fine settings (opacity, tone, threshold, fade, dot, seed, islands…). */
  field?: Omit<ParticleFieldProps, "impulse" | "className" | "src">;
  /** The level of the screens' titles: h2 when the page around already has its h1. */
  headingLevel?: "h1" | "h2";
  /** Fill the viewport, or the parent box (give it a height). */
  fill?: "screen" | "parent";
  className?: string;
  children: React.ReactNode;
};

/** A scene-* module, an image address (a data URI, a URL) or the seeded islands. */
export type AuthScene = "islands" | (string & {}) | ParticleScene;

export function AuthLayout({
  variant = "split",
  side = "start",
  brand,
  eyebrow,
  statement,
  footer,
  scene,
  text,
  field,
  fill = "screen",
  headingLevel = "h1",
  className,
  children,
}: AuthLayoutProps) {
  const impulse = React.useRef(0);
  const [step, setStep] = React.useState(0);
  const [screenScene, setScreenScene] = React.useState<AuthSceneValue | null>(
    null,
  );
  const seed = (field?.seed ?? 7) + step * 13;
  const pulse = React.useMemo<AuthPulse>(
    () => ({
      pulse: () => pulseImpulse(impulse),
      travel: setStep,
      scene: setScreenScene,
    }),
    [],
  );
  const onKeyDown = (e: React.KeyboardEvent) => bumpFromKey(impulse, e);
  const centered = variant === "centered";
  const column = React.useRef<HTMLDivElement>(null);
  const shown = (screenScene ??
    scene ??
    (centered ? dustHorizon : spotlightFigure)) as AuthScene;
  const islands = shown === "islands";
  const look: ParticleFieldProps = islands
    ? {}
    : {
        src: shown,
        text,
        // Scenes are trimmed to their subject: shown whole. The horizon is a landscape and
        // fills the field instead, resting on its bottom edge.
        fit: shown === dustHorizon ? "cover" : "contain",
        scale: shown === dustHorizon ? 1 : 0.94,
        fade: 0.55,
        align: shown === dustHorizon ? "bottom" : "center",
      };
  // Centred: the dots stay around the column of the card, never under its text.
  const particles = (
    <ParticleField
      {...look}
      {...field}
      seed={seed}
      impulse={impulse}
      exclude={centered ? column : undefined}
    />
  );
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
            <div className="absolute inset-0 -z-10">{particles}</div>
            {/* Below 1024 px the column fills the width: room at the bottom keeps a band of the scene. */}
            <div className="flex flex-1 flex-col items-center justify-center px-4 pt-10 pb-40 @md:px-6 @5xl:pb-10">
              {/* The column the dots keep clear of: brand, card, statement and footer. */}
              <div
                ref={column}
                className="flex w-full max-w-[440px] flex-col items-center gap-6"
              >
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
              {/* The scene takes the space between the brand and the statement: never under the text. */}
              <div className="relative min-h-[240px] flex-1">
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
