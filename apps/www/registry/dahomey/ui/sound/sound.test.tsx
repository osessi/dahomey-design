// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SOUND_SETTINGS, effectiveOutput } from "./sound-context";

const played: { volume?: number; offset?: number; duration?: number }[] = [];
vi.mock("./sound-engine", () => ({
  resumeAudio: async () => ({ currentTime: 0 }),
  loadSound: async () => ({ duration: 1 }),
  playBuffer: (_ctx: unknown, buffer: { duration: number }, options: { volume?: number; offset?: number; duration?: number }) => {
    played.push(options);
    return { buffer, stop: () => {}, setVolume: () => {}, position: () => 0 };
  },
}));

const { SoundButton } = await import("./sound-button");
const { SoundProvider } = await import("./sound-provider");

const sound = { name: "click", src: "/click.mp3" };
const flush = () => new Promise((r) => setTimeout(r, 0));

describe("effectiveOutput", () => {
  const base = { volume: 1, muted: false, reducedMotion: "soften" as const };
  it("multiplies the sound's own volume by the master volume", () => {
    expect(effectiveOutput({ volume: 0.5, playbackRate: 1.2 }, { ...base, volume: 0.5 }, false)).toEqual({ volume: 0.25, playbackRate: 1.2, silent: false });
  });
  it("is silent when muted", () => {
    expect(effectiveOutput({ volume: 1, playbackRate: 1 }, { ...base, muted: true }, false)).toMatchObject({ volume: 0, silent: true });
  });
  it("treats reduced motion as a hint: softened by default, muted or ignored on request", () => {
    expect(effectiveOutput({ volume: 1, playbackRate: 1 }, base, true).volume).toBe(0.5);
    expect(effectiveOutput({ volume: 1, playbackRate: 1 }, { ...base, reducedMotion: "mute" }, true).silent).toBe(true);
    expect(effectiveOutput({ volume: 1, playbackRate: 1 }, { ...base, reducedMotion: "ignore" }, true).volume).toBe(1);
  });
  it("defaults to full volume without a provider", () => {
    expect(DEFAULT_SOUND_SETTINGS).toMatchObject({ volume: 1, muted: false, reducedMotion: "soften" });
  });
});

describe("SoundButton", () => {
  beforeEach(() => {
    played.length = 0;
  });

  it("plays once on press with the pointer, and once from the keyboard", async () => {
    render(<SoundButton sound={sound}>Valider</SoundButton>);
    const button = screen.getByRole("button", { name: "Valider" });
    fireEvent.pointerDown(button, { button: 0 });
    fireEvent.click(button, { detail: 1 });
    await flush();
    expect(played).toHaveLength(1);
    fireEvent.click(button, { detail: 0 });
    await flush();
    expect(played).toHaveLength(2);
  });

  it("plays a sprite segment", async () => {
    render(
      <SoundButton sound={sound} trigger="click" spriteId="done" soundOptions={{ sprite: { done: [400, 600] } }}>
        Fini
      </SoundButton>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Fini" }));
    await flush();
    expect(played[0]).toMatchObject({ offset: 0.4, duration: 0.6 });
  });

  it("follows the provider's volume and mute", async () => {
    const { unmount } = render(
      <SoundProvider defaultVolume={0.5}>
        <SoundButton sound={sound} trigger="click">
          Demi
        </SoundButton>
      </SoundProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Demi" }));
    await flush();
    expect(played[0].volume).toBe(0.5);
    unmount();
    render(
      <SoundProvider defaultMuted>
        <SoundButton sound={sound} trigger="click">
          Muet
        </SoundButton>
      </SoundProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Muet" }));
    await flush();
    expect(played).toHaveLength(1);
  });
});
