// @vitest-environment jsdom
import { act, cleanup, render, renderHook } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePrefersReducedMotion, useInView } from "../use-in-view";
import { staged } from "../motion-tokens";

type Callback = (entries: { isIntersecting: boolean }[]) => void;
let observers: { callback: Callback; options: IntersectionObserverInit; disconnect: () => void }[] = [];

beforeEach(() => {
  observers = [];
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      callback: Callback;
      options: IntersectionObserverInit;
      constructor(callback: Callback, options: IntersectionObserverInit) {
        this.callback = callback;
        this.options = options;
        observers.push(this);
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function Probe({ onState }: { onState: (s: { seen: boolean; visible: boolean }) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const state = useInView(ref, { threshold: 0.5 });
  onState(state);
  return <div ref={ref} />;
}

describe("useInView", () => {
  it("starts unseen, then remembers it was seen after leaving", () => {
    const states: { seen: boolean; visible: boolean }[] = [];
    render(<Probe onState={(s) => states.push(s)} />);
    expect(states.at(-1)).toEqual({ seen: false, visible: false });
    expect(observers[0].options.threshold).toBe(0.5);

    act(() => observers[0].callback([{ isIntersecting: true }]));
    expect(states.at(-1)).toEqual({ seen: true, visible: true });

    act(() => observers[0].callback([{ isIntersecting: false }]));
    expect(states.at(-1)).toEqual({ seen: true, visible: false });
  });

  it("shows everything when IntersectionObserver is missing", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const states: { seen: boolean; visible: boolean }[] = [];
    render(<Probe onState={(s) => states.push(s)} />);
    expect(states.at(-1)).toEqual({ seen: true, visible: true });
  });
});

describe("usePrefersReducedMotion", () => {
  function stubMatchMedia(matches: boolean) {
    const listeners = new Set<() => void>();
    const query = {
      matches,
      addEventListener: (_: string, l: () => void) => listeners.add(l),
      removeEventListener: (_: string, l: () => void) => listeners.delete(l),
    };
    vi.stubGlobal("matchMedia", () => query);
    return {
      set(value: boolean) {
        query.matches = value;
        listeners.forEach((l) => l());
      },
    };
  }

  it("follows the system setting live", () => {
    const media = stubMatchMedia(false);
    const { result } = renderHook(() => usePrefersReducedMotion());
    expect(result.current).toBe(false);
    act(() => media.set(true));
    expect(result.current).toBe(true);
  });
});

describe("staged", () => {
  it("delays each index by a step, capped", () => {
    expect(staged(0)).toBe(0);
    expect(staged(3, 0.1)).toBeCloseTo(0.3);
    expect(staged(50, 0.1, 0.5)).toBe(0.5);
    expect(staged(-2)).toBe(0);
  });
});
