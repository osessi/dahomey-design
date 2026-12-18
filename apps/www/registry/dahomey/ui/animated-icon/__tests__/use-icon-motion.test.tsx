// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ reduced: false, resolve: [] as (() => void)[], start: vi.fn(), set: vi.fn() }));

vi.mock("motion/react", async (original) => {
  const actual = await original<typeof import("motion/react")>();
  const controls = {
    start: (variant: string) => {
      state.start(variant);
      return new Promise<void>((r) => state.resolve.push(r));
    },
    set: (variant: string) => state.set(variant),
  };
  return { ...actual, useAnimation: () => controls, useReducedMotion: () => state.reduced };
});

const { useIconMotion } = await import("../use-icon-motion");

beforeEach(() => {
  state.reduced = false;
  state.resolve = [];
  state.start.mockClear();
  state.set.mockClear();
});

describe("useIconMotion", () => {
  it("plays the gesture once per hover, then snaps to rest so the next hover replays it", async () => {
    const { result } = renderHook(() => useIconMotion());
    act(() => result.current.start());
    act(() => result.current.start());
    expect(state.start.mock.calls).toEqual([["animate"]]);
    await act(async () => state.resolve.shift()!());
    expect(state.set).toHaveBeenCalledWith("normal");
    act(() => result.current.start());
    expect(state.start.mock.calls).toEqual([["animate"], ["animate"]]);
  });

  it("glides home on leave, and does not snap once stopped", async () => {
    const { result } = renderHook(() => useIconMotion());
    act(() => result.current.start());
    act(() => result.current.stop());
    expect(state.start.mock.calls).toEqual([["animate"], ["normal"]]);
    await act(async () => state.resolve.shift()!());
    expect(state.set).not.toHaveBeenCalled();
  });

  it("wires pointer and keyboard the same way", () => {
    const { result } = renderHook(() => useIconMotion());
    const { bind, start, stop } = result.current;
    expect(bind.onMouseEnter).toBe(start);
    expect(bind.onFocus).toBe(start);
    expect(bind.onMouseLeave).toBe(stop);
    expect(bind.onBlur).toBe(stop);
  });

  it("never moves under prefers-reduced-motion", () => {
    state.reduced = true;
    const { result } = renderHook(() => useIconMotion());
    expect(result.current.motionAllowed).toBe(false);
    act(() => result.current.start());
    expect(state.start).not.toHaveBeenCalled();
  });

  it("does nothing once unmounted", () => {
    const { result, unmount } = renderHook(() => useIconMotion());
    const { start } = result.current;
    unmount();
    start();
    expect(state.start).not.toHaveBeenCalled();
  });
});
