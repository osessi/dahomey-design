// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { ActiveMarker, ActiveMarkerItem } from "../active-marker";
import { AnimatedList } from "../animated-list";
import { AnimatedNumber } from "../animated-number";
import { cursorMode } from "../custom-cursor";
import { DecodeText } from "../decode-text";
import { Marquee } from "../marquee";
import { Odometer } from "../odometer";
import { ProgressSteps } from "../progress-steps";
import { Reveal } from "../reveal";
import { RevealTitle } from "../reveal-title";
import { ScrollProgress } from "../scroll-progress";
import { SkeletonSwap } from "../skeleton";
import { TextEffect } from "../text-effect";
import { ThinkingIndicator } from "../thinking-indicator";
import { TypedEyebrow } from "../typed-eyebrow";

const NNBSP = " ";

/** jsdom has no matchMedia: answer `reduce` for prefers-reduced-motion when asked to. */
function setReducedMotion(reduce: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduce && query.includes("prefers-reduced-motion"),
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  }));
}

beforeEach(() => {
  setReducedMotion(false);
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private cb: (e: { isIntersecting: boolean }[]) => void) {}
      observe() {
        this.cb([{ isIntersecting: true }]);
      }
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("numbers", () => {
  it("Odometer gives screen readers the formatted value and rolls hidden columns", () => {
    const { container } = render(<Odometer value={48960} suffix=" €" />);
    expect(container.querySelector(".sr-only")?.textContent).toBe(`48${NNBSP}960 €`);
    expect(container.querySelectorAll('[aria-hidden="true"] .flex-col')).toHaveLength(5);
  });

  it("AnimatedNumber announces the final value only", () => {
    const { container } = render(<AnimatedNumber value={1200} prefix="+" />);
    expect(container.querySelector(".sr-only")?.textContent).toBe(`+1${NNBSP}200`);
  });
});

describe("text", () => {
  it("TextEffect, DecodeText and TypedEyebrow keep the real text for screen readers", () => {
    render(
      <>
        <TextEffect>Bonjour le monde</TextEffect>
        <DecodeText text="REGISTRE" />
        <TypedEyebrow phrases={["Animations", "Transitions"]} />
      </>,
    );
    expect(screen.getByText("Bonjour le monde").className).toContain("sr-only");
    expect(screen.getByText("REGISTRE").className).toContain("sr-only");
    expect(screen.getByText("Animations").className).toContain("sr-only");
  });

  it("RevealTitle is one heading, read whole", () => {
    render(<RevealTitle as="h2" lines={["Une ligne", "Deux lignes"]} />);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Une ligne Deux lignes");
  });

});

describe("loops and lists", () => {
  it("Marquee hides and disables the copies that close the loop", () => {
    const { container } = render(
      <Marquee label="Signes">
        <a href="#a">Gbe</a>
        <a href="#b">Yeku</a>
      </Marquee>,
    );
    expect(screen.getByRole("region", { name: "Signes" })).toBeTruthy();
    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(container.querySelectorAll("[inert]").length).toBeGreaterThan(0);
  });

  it("AnimatedList adds one item per interval, newest first", () => {
    vi.useFakeTimers();
    render(
      <AnimatedList label="Activité" interval={500}>
        <span key="a">A</span>
        <span key="b">B</span>
      </AnimatedList>,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getAllByRole("listitem")[0].textContent).toBe("B");
  });
});

describe("loading and AI", () => {
  it("ProgressSteps announces the step at work, then the done line", () => {
    vi.useFakeTimers();
    const { rerender } = render(<ProgressSteps steps={["Lire", "Écrire"]} interval={1000} doneLabel="Prêt" />);
    expect(screen.getByRole("status").textContent).toBe("Lire");
    act(() => vi.advanceTimersByTime(1100));
    expect(screen.getByRole("status").textContent).toBe("Écrire");
    rerender(<ProgressSteps steps={["Lire", "Écrire"]} interval={1000} done doneLabel="Prêt" />);
    expect(screen.getByRole("status").textContent).toBe("Prêt");
  });

  it("SkeletonSwap marks the region busy while loading", () => {
    const { rerender } = render(
      <SkeletonSwap loading fallback={<span>…</span>}>
        <p>Contenu</p>
      </SkeletonSwap>,
    );
    expect(screen.getByRole("status", { name: "Chargement" }).getAttribute("aria-busy")).toBe("true");
    rerender(
      <SkeletonSwap loading={false} fallback={<span>…</span>}>
        <p>Contenu</p>
      </SkeletonSwap>,
    );
    expect(screen.getByText("Contenu")).toBeTruthy();
  });

  it("ThinkingIndicator is a status announcing its first word", () => {
    render(<ThinkingIndicator words={["Réflexion", "Rédaction"]} />);
    expect(screen.getByRole("status").textContent).toContain("Réflexion…");
  });
});

describe("pointer and layout", () => {
  it("cursorMode reads the element under the pointer", () => {
    document.body.innerHTML = '<a href="#" data-cursor="Voir"><span id="in">x</span></a><button id="b">b</button><input id="t" /><p id="p">p</p>';
    expect(cursorMode(document.getElementById("in"))).toEqual({ kind: "label", text: "Voir" });
    expect(cursorMode(document.getElementById("b"))).toEqual({ kind: "hover" });
    expect(cursorMode(document.getElementById("t"))).toEqual({ kind: "text" });
    expect(cursorMode(document.getElementById("p"))).toEqual({ kind: "idle" });
    document.body.innerHTML = "";
  });

  it("ActiveMarker draws one marker, on the current item", () => {
    const { container } = render(
      <ActiveMarker value="b">
        <ActiveMarkerItem value="a">
          <button type="button">A</button>
        </ActiveMarkerItem>
        <ActiveMarkerItem value="b">
          <button type="button">B</button>
        </ActiveMarkerItem>
      </ActiveMarker>,
    );
    const markers = container.querySelectorAll('[data-slot="active-marker-indicator"]');
    expect(markers).toHaveLength(1);
    expect(markers[0].parentElement?.textContent).toBe("B");
  });

  it("ScrollProgress is a progressbar", () => {
    render(<ScrollProgress variant="ruler" />);
    const bar = screen.getByRole("progressbar", { name: "Progression de la lecture" });
    expect(bar.getAttribute("aria-valuemin")).toBe("0");
    expect(bar.getAttribute("aria-valuemax")).toBe("100");
  });
});

describe("accessibility", () => {
  it("has no axe violations", async () => {
    const { container } = render(
      <main>
        <Reveal>
          <p>Bloc</p>
        </Reveal>
        <RevealTitle lines="Un titre." />
        <Odometer value={1204} />
        <AnimatedNumber value={64} suffix=" %" />
        <TypedEyebrow phrases={["Animations"]} />
        <DecodeText text="STATUT" />
        <Marquee label="Bande">
          <span>Gbe</span>
        </Marquee>
        <ProgressSteps steps={["Lire"]} />
        <ThinkingIndicator words={["Réflexion"]} />
        <ScrollProgress />
        <ActiveMarker value="a">
          <ActiveMarkerItem value="a">
            <button type="button">A</button>
          </ActiveMarkerItem>
        </ActiveMarker>
      </main>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });
});
