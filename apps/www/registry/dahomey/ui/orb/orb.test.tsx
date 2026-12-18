// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { FrameInput } from "./renderer";

/** Frames the (fake) renderer was asked to draw. */
const frames: FrameInput[] = [];
const sizes: [number, number][] = [];
let disposed = 0;

vi.mock("./renderer", () => ({
  OrbRenderer: class {
    setDrawingSize(w: number, h: number) {
      sizes.push([w, h]);
    }
    render(f: FrameInput) {
      frames.push(f);
    }
    dispose() {
      disposed++;
    }
  },
}));

import {
  Orb,
  OrbActing,
  OrbConfirming,
  OrbConsulting,
  OrbListening,
  OrbSleeping,
  OrbSpeaking,
  OrbThinking,
  type OrbState,
} from "./index";
import { BEAD, DEFAULT_INKS, DRIFT_LEG_MS, LOOKS, driftInks, resolvePalette, toCss } from "./look";

let clock = 0;

function mockMatchMedia(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: reduce && query.includes("prefers-reduced-motion: reduce"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      onchange: null,
      dispatchEvent: vi.fn(),
    })),
  );
}

/** A WebGL2 context good enough for the orb's feature check (the renderer is faked). */
function mockWebGL2({ halfFloat = true } = {}) {
  const loseContext = vi.fn();
  const gl = {
    getExtension: (name: string) =>
      name === "WEBGL_lose_context" ? { loseContext } : halfFloat ? {} : null,
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
    ((type: string) => (type === "webgl2" ? gl : null)) as never,
  );
  return { loseContext };
}

/** Runs animation frames, each 50 ms after the previous one. */
async function runFrames(n: number) {
  for (let i = 0; i < n; i++) {
    await act(async () => {
      vi.advanceTimersByTime(50);
    });
  }
}

beforeEach(() => {
  frames.length = 0;
  disposed = 0;
  sizes.length = 0;
  clock = 0;
  vi.useFakeTimers();
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) =>
    window.setTimeout(() => cb((clock += 50)), 50),
  );
  vi.stubGlobal("cancelAnimationFrame", (id: number) => window.clearTimeout(id));
  vi.spyOn(performance, "now").mockImplementation(() => clock);
  mockMatchMedia(false);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Orb", () => {
  it("shows the static fallback when WebGL is unavailable", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    render(<Orb state="listening" label="Orb listening" />);
    await act(async () => {});
    expect(screen.getByRole("img", { name: "Orb listening" })).toBeTruthy();
    expect(screen.getByTestId("orb-fallback")).toBeTruthy();
    expect(document.querySelector("canvas")).toBeNull();
  });

  it("is decorative (aria-hidden, no role) unless it has a label", async () => {
    mockMatchMedia(true);
    const { container } = render(<Orb state="thinking" />);
    await act(async () => {});
    const root = container.querySelector("[data-orb-state]")!;
    expect(root.getAttribute("aria-hidden")).toBe("true");
    expect(root.getAttribute("role")).toBeNull();
    expect(root.getAttribute("aria-label")).toBeNull();
  });

  it("shows the fallback, without throwing, when reduced motion is requested", async () => {
    mockMatchMedia(true);
    mockWebGL2();
    expect(() => render(<Orb state="thinking" />)).not.toThrow();
    await act(async () => {});
    expect(screen.getByTestId("orb-fallback")).toBeTruthy();
    expect(frames).toHaveLength(0);
  });

  it("renders with WebGL at size x devicePixelRatio, capped at 3", async () => {
    mockWebGL2();
    vi.stubGlobal("devicePixelRatio", 4);
    render(<Orb size={100} />);
    await runFrames(1);
    expect(screen.queryByTestId("orb-fallback")).toBeNull();
    expect(sizes.at(-1)).toEqual([300, 300]);
    const wrap = document.querySelector<HTMLElement>("[data-orb-state]")!;
    expect(wrap.style.width).toBe("100px");
    expect(wrap.style.height).toBe("100px");
  });

  it("state drives the shader uniforms from look.ts", async () => {
    mockWebGL2();
    const { rerender } = render(<Orb state="sleeping" />);
    await runFrames(2);
    expect(frames.at(-1)!.u.iris).toBe(0);
    rerender(<Orb state="acting" />);
    expect(document.querySelector("[data-orb-state]")!.getAttribute("data-orb-state")).toBe("acting");
    await runFrames(20);
    const u = frames.at(-1)!.u;
    expect(u.iris).toBeCloseTo(LOOKS.acting.iris, 2);
    expect(u.sparks).toBeCloseTo(LOOKS.acting.sparks, 2);
    expect(u.tone[0]).toBeCloseTo(LOOKS.acting.tone[0], 2);
    expect(u.look[0]).toBeCloseTo(LOOKS.acting.look![0], 2);
  });

  it("eyes follow the page pointer, then relax to the centre", async () => {
    mockWebGL2();
    render(<Orb state="sleeping" />);
    await runFrames(1);
    // The orb sits at the origin in jsdom (zero rect): a pointer far right and up.
    fireEvent.pointerMove(window, { clientX: 800, clientY: -400 });
    await runFrames(10);
    const [x, y] = frames.at(-1)!.u.look;
    expect(x).toBeGreaterThan(0.6);
    expect(y).toBeGreaterThan(0.3);
    await runFrames(80);
    const [rx, ry] = frames.at(-1)!.u.look;
    expect(Math.hypot(rx, ry)).toBeLessThan(0.02);
  });

  it("does not follow the pointer when followPointer is false", async () => {
    mockWebGL2();
    render(<Orb state="sleeping" followPointer={false} />);
    await runFrames(1);
    fireEvent.pointerMove(window, { clientX: 800, clientY: -400 });
    await runFrames(10);
    expect(frames.at(-1)!.u.look).toEqual([0, 0]);
  });

  it("calls onClick and is a button when clickable", async () => {
    mockWebGL2();
    const onClick = vi.fn();
    render(<Orb onClick={onClick} label="Wake the orb" />);
    fireEvent.click(screen.getByRole("button", { name: "Wake the orb" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    await runFrames(4);
    expect(frames.at(-1)!.happy).toBeGreaterThan(0);
  });
});

describe("WebGL context lifetime", () => {
  it("disposes the renderer, loses the context and removes the canvas on unmount", async () => {
    const { loseContext } = mockWebGL2();
    const { unmount } = render(<Orb />);
    await runFrames(1);
    expect(document.querySelectorAll("canvas")).toHaveLength(1);
    unmount();
    expect(disposed).toBe(1);
    expect(loseContext).toHaveBeenCalledTimes(1);
    expect(document.querySelector("canvas")).toBeNull();
  });

  it("releases a context it rejects for a missing half-float extension", async () => {
    const { loseContext } = mockWebGL2({ halfFloat: false });
    render(<Orb />);
    await act(async () => {});
    expect(loseContext).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("orb-fallback")).toBeTruthy();
    expect(document.querySelector("canvas")).toBeNull();
  });

  it("still renders after StrictMode's double mount, with one canvas and one live context", async () => {
    const { loseContext } = mockWebGL2();
    const { unmount } = render(
      <StrictMode>
        <Orb />
      </StrictMode>,
    );
    await runFrames(3);
    expect(screen.queryByTestId("orb-fallback")).toBeNull();
    expect(document.querySelectorAll("canvas")).toHaveLength(1);
    // The first mount's context was released; the second one is live and drawing.
    expect(loseContext).toHaveBeenCalledTimes(1);
    expect(disposed).toBe(1);
    const drawn = frames.length;
    await runFrames(2);
    expect(frames.length).toBeGreaterThan(drawn);
    unmount();
    expect(loseContext).toHaveBeenCalledTimes(2);
    expect(disposed).toBe(2);
  });
});

describe("per-state components", () => {
  const cases: [string, (p: { size?: number }) => React.ReactNode, OrbState][] = [
    ["OrbSleeping", OrbSleeping, "sleeping"],
    ["OrbListening", OrbListening, "listening"],
    ["OrbThinking", OrbThinking, "thinking"],
    ["OrbConsulting", OrbConsulting, "consulting"],
    ["OrbActing", OrbActing, "acting"],
    ["OrbConfirming", OrbConfirming, "confirming"],
    ["OrbSpeaking", OrbSpeaking, "speaking"],
  ];
  for (const [name, Component, state] of cases) {
    it(`${name} renders the ${state} state`, async () => {
      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
      const { container } = render(<Component size={64} />);
      await act(async () => {});
      expect(container.querySelector("[data-orb-state]")!.getAttribute("data-orb-state")).toBe(state);
      expect(container.querySelector("[data-orb-fallback-state]")!.getAttribute("data-orb-fallback-state")).toBe(state);
    });
  }
});

describe("looks: eyes, rest, palette, drift", () => {
  it("passes each eye style to the renderer", async () => {
    mockWebGL2();
    const { rerender } = render(<Orb />);
    await runFrames(1);
    expect(frames.at(-1)!.eyes).toBe("soft");
    for (const eyes of ["almond", "pills", "soft"] as const) {
      rerender(<Orb eyes={eyes} />);
      await runFrames(2);
      expect(frames.at(-1)!.eyes).toBe(eyes);
    }
  });

  it("defaults to the theme inks (today's behaviour)", async () => {
    mockWebGL2();
    render(<Orb />);
    await runFrames(1);
    expect(frames.at(-1)!.accent).toEqual(DEFAULT_INKS);
  });

  it("a named palette or a colour pair sets the inks, updated without a new context", async () => {
    mockWebGL2();
    const { rerender } = render(<Orb palette="violet" />);
    await runFrames(1);
    expect(frames.at(-1)!.accent).toEqual(resolvePalette("violet", DEFAULT_INKS));
    rerender(<Orb palette={["#ff0000", "#00ff00"]} />);
    await runFrames(2);
    expect(frames.at(-1)!.accent).toEqual([
      [1, 0, 0],
      [0, 1, 0],
    ]);
    rerender(<Orb palette={["#ff0000", "bad"]} />);
    await runFrames(2);
    expect(frames.at(-1)!.accent).toEqual(resolvePalette("indigo", DEFAULT_INKS));
    expect(document.querySelectorAll("canvas")).toHaveLength(1);
    expect(disposed).toBe(0);
  });

  it("breathe scales the resting orb; still keeps it at scale 1 and stops rendering", async () => {
    mockWebGL2();
    const { unmount } = render(<Orb rest="breathe" />);
    await runFrames(30);
    const scales = new Set(frames.map((f) => f.scale));
    expect(scales.size).toBeGreaterThan(2);
    unmount();

    frames.length = 0;
    render(<Orb rest="still" />);
    await runFrames(30);
    expect(frames.every((f) => f.scale === 1)).toBe(true);
    const drawn = frames.length;
    await runFrames(20);
    // Nothing glides at rest: no frame until a blink, the pointer or a prop change.
    expect(frames.length).toBe(drawn);
  });

  it("drift glides the inks over time, even when still", async () => {
    mockWebGL2();
    render(<Orb rest="still" drift />);
    await runFrames(2);
    const first = frames.at(-1)!.accent;
    await runFrames(60);
    const later = frames.at(-1)!.accent;
    expect(later).not.toEqual(first);
    // 3 s of drift at most: still on the first leg, close to the start.
    expect(Math.abs(later[0][0] - driftInks(0)[0][0])).toBeLessThan(0.2);
    expect(DRIFT_LEG_MS).toBeGreaterThan(3000);
  });

  it("under reduced motion the fallback shows the frozen drift start and the palette", async () => {
    mockMatchMedia(true);
    mockWebGL2();
    const { container, rerender } = render(<Orb drift />);
    await act(async () => {});
    const stop = () => container.querySelector("stop")!.getAttribute("stop-color");
    expect(stop()).toBe(toCss(driftInks(0, true)[0], 1));
    rerender(<Orb palette="kente" eyes="pills" />);
    await act(async () => {});
    expect(stop()).toBe(toCss(resolvePalette("kente", DEFAULT_INKS)[0], 1));
    expect(frames).toHaveLength(0);
  });

  it("per-state components pass the new props through", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { container } = render(<OrbThinking palette="blue" eyes="almond" rest="still" drift={false} />);
    await act(async () => {});
    const stop = container.querySelector("stop")!.getAttribute("stop-color");
    expect(stop).toBe(toCss(resolvePalette("blue", DEFAULT_INKS)[0], 1));
  });
});

describe("fallback beads", () => {
  it("consulting shows eight silver beads; other states none", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { container, rerender } = render(<Orb state="consulting" />);
    await act(async () => {});
    const beads = container.querySelectorAll("[data-orb-bead]");
    expect(beads).toHaveLength(8);
    expect(container.querySelector("[data-orb-bead] circle")!.getAttribute("fill")).toBe(toCss(BEAD));
    rerender(<Orb state="thinking" />);
    await act(async () => {});
    expect(container.querySelectorAll("[data-orb-bead]")).toHaveLength(0);
  });
});
