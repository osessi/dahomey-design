"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { CSS_EASE, DURATION, EASE } from "@/components/dahomey/motion/motion-tokens";
import { usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

export type RouteTransitionVariant = "fade" | "rise" | "slide";

type Run = (update: () => void) => void;
const RunContext = React.createContext<Run | null>(null);

type ViewTransitionDocument = Document & { startViewTransition?: (update: () => Promise<void> | void) => unknown };

/** True when the browser has the View Transitions API. */
export function supportsViewTransitions(): boolean {
  return typeof document !== "undefined" && typeof (document as ViewTransitionDocument).startViewTransition === "function";
}

const FRAMES: Record<RouteTransitionVariant, { out: string; in: string; hidden: { opacity: number; x?: number; y?: number } }> = {
  fade: { out: "to{opacity:0}", in: "from{opacity:0}", hidden: { opacity: 0 } },
  rise: { out: "to{opacity:0;transform:translateY(-8px)}", in: "from{opacity:0;transform:translateY(14px)}", hidden: { opacity: 0, y: 14 } },
  slide: { out: "to{opacity:0;transform:translateX(-28px)}", in: "from{opacity:0;transform:translateX(28px)}", hidden: { opacity: 0, x: 28 } },
};

/** The view-transition CSS for one named region and variant. */
export function viewTransitionCss(name: string, variant: RouteTransitionVariant): string {
  const f = FRAMES[variant];
  const out = Math.round(DURATION.fast * 1000);
  const enter = Math.round(DURATION.page * 1000);
  return [
    `::view-transition-old(${name}){animation:${out}ms ${CSS_EASE.exit} both ${name}-out}`,
    `::view-transition-new(${name}){animation:${enter}ms ${CSS_EASE.arrive} ${Math.round(out * 0.6)}ms both ${name}-in}`,
    `@keyframes ${name}-out{${f.out}}`,
    `@keyframes ${name}-in{${f.in}}`,
    `@media (prefers-reduced-motion: reduce){::view-transition-old(${name}),::view-transition-new(${name}){animation:none}}`,
  ].join("");
}

export type RouteTransitionProps = {
  /** Identifies the page shown: usually `usePathname()`. A change plays the transition. */
  routeKey: string;
  /** Default "rise". */
  variant?: RouteTransitionVariant;
  children: React.ReactNode;
  className?: string;
};

/**
 * Animates the change from one page to the next. Navigations started by `TransitionLink`
 * (or `useRouteTransition`) go through the browser's View Transitions API: the old page
 * leaves while the new one arrives, with no layout jump. Browsers without it get the same
 * entrance drawn with Motion. Under reduced motion the page simply changes.
 *
 * Put it in a layout, around `children`, with `routeKey={usePathname()}`.
 */
export function RouteTransition({ routeKey, variant = "rise", children, className }: RouteTransitionProps) {
  const reduced = usePrefersReducedMotion();
  const name = `dh-route-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const pending = React.useRef<(() => void) | null>(null);
  const [native, setNative] = React.useState(false);
  const [first] = React.useState(routeKey);

  // The new page is in the DOM: let the view transition take its "after" snapshot.
  React.useLayoutEffect(() => {
    pending.current?.();
    pending.current = null;
  }, [routeKey]);

  const run = React.useCallback<Run>(
    (update) => {
      const doc = document as ViewTransitionDocument;
      if (reduced || !doc.startViewTransition) {
        setNative(false);
        update();
        return;
      }
      setNative(true);
      doc.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            const timeout = window.setTimeout(resolve, 600);
            pending.current = () => {
              window.clearTimeout(timeout);
              resolve();
            };
            update();
          }),
      );
    },
    [reduced],
  );

  const animated = !reduced && !native && routeKey !== first;

  return (
    <RunContext.Provider value={run}>
      <style>{viewTransitionCss(name, variant)}</style>
      <motion.div
        key={routeKey}
        data-slot="route-transition"
        data-variant={variant}
        className={className}
        style={{ viewTransitionName: name }}
        initial={animated ? FRAMES[variant].hidden : false}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: DURATION.page, ease: EASE.arrive }}
      >
        {children}
      </motion.div>
    </RunContext.Provider>
  );
}

/**
 * Starts a navigation (or any state change that swaps the page) as a route transition:
 * `const go = useRouteTransition(); go(() => router.push("/a"))`. Outside a
 * `RouteTransition` it just runs the update.
 */
export function useRouteTransition(): Run {
  const run = React.useContext(RunContext);
  return React.useCallback<Run>((update) => (run ? run(update) : update()), [run]);
}

/** A Next.js `Link` whose navigation plays the route transition. Modified clicks (new tab…) behave as usual. */
export function TransitionLink({ href, onClick, ...props }: React.ComponentProps<typeof Link> & { href: string }) {
  const router = useRouter();
  const go = useRouteTransition();
  return (
    <Link
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (props.target && props.target !== "_self") return;
        event.preventDefault();
        go(() => router.push(href));
      }}
      {...props}
    />
  );
}
