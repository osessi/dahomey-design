// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";

import { Toaster, toast } from "../toast";

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  // jsdom has no matchMedia; the Fa loader of loading toasts reads it.
  window.matchMedia ??= ((query: string) =>
    ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList);
});

afterEach(async () => {
  act(() => toast.dismiss());
  await act(async () => {
    vi.runOnlyPendingTimers();
  });
  vi.useRealTimers();
  cleanup();
});

// `region` is a page-level rule (all content inside landmarks): it is the
// app's job, and portalled overlays render outside them by design.
const AXE_OPTIONS = { rules: { region: { enabled: false } } };

describe("Toast", () => {
  it("renders an empty, labelled notifications region", () => {
    render(<Toaster />);
    expect(screen.getByRole("region", { name: "Notifications" })).toBeTruthy();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it('shows a toast with role="status", its title and description', async () => {
    render(<Toaster />);
    act(() => {
      toast("Changes saved", { description: "Just now" });
    });
    const status = await screen.findByRole("status");
    expect(status.textContent).toContain("Changes saved");
    expect(status.textContent).toContain("Just now");
  });

  it("announces errors with role=\"alert\"", async () => {
    render(<Toaster />);
    act(() => {
      toast.error("Upload failed");
    });
    expect((await screen.findByRole("alert")).textContent).toContain("Upload failed");
  });

  it("dismisses itself after its duration", async () => {
    render(<Toaster />);
    act(() => {
      toast("Changes saved", { duration: 2000 });
    });
    await screen.findByRole("status");
    await act(async () => {
      vi.advanceTimersByTime(1900);
    });
    expect(screen.queryByRole("status")).not.toBeNull();
    await act(async () => {
      vi.advanceTimersByTime(200);
    });
    await act(async () => {
      vi.runOnlyPendingTimers();
    });
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("runs its action and closes", async () => {
    const onUndo = vi.fn();
    render(<Toaster />);
    act(() => {
      toast("Message archived", { action: { label: "Undo", onClick: onUndo } });
    });
    const undo = await screen.findByRole("button", { name: "Undo" });
    act(() => undo.click());
    expect(onUndo).toHaveBeenCalledTimes(1);
    await act(async () => {
      vi.runOnlyPendingTimers();
    });
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("follows a promise: a loading toast that turns into a success and then closes", async () => {
    render(<Toaster duration={3000} />);
    let resolve!: (v: string) => void;
    act(() => {
      toast.promise(new Promise<string>((r) => (resolve = r)), {
        loading: "Uploading",
        success: (name) => `${name} uploaded`,
        error: "Upload failed",
      });
    });
    expect((await screen.findByRole("status")).textContent).toContain("Uploading");
    // Loading toasts wait for the promise, however long it takes.
    await act(async () => {
      vi.advanceTimersByTime(10_000);
    });
    expect(screen.getByRole("status").textContent).toContain("Uploading");
    await act(async () => {
      resolve("report.pdf");
    });
    expect((await screen.findByRole("status")).textContent).toContain("report.pdf uploaded");
    await act(async () => {
      vi.advanceTimersByTime(3100);
    });
    await act(async () => {
      vi.runOnlyPendingTimers();
    });
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("can be dismissed by id", async () => {
    render(<Toaster />);
    let id = "";
    act(() => {
      id = toast("Uploading", { duration: Infinity });
    });
    await screen.findByRole("status");
    act(() => toast.dismiss(id));
    await act(async () => {
      vi.runOnlyPendingTimers();
    });
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("has no axe violations with a toast visible", async () => {
    render(<Toaster />);
    act(() => {
      toast.success("Changes saved", { description: "Just now", action: { label: "Undo", onClick: () => {} } });
    });
    await screen.findByRole("status");
    const results = await axe(document.body, AXE_OPTIONS);
    expect(results.violations).toEqual([]);
  });

  it("animates with CSS transitions that prefers-reduced-motion switches off", async () => {
    render(<Toaster />);
    act(() => {
      toast("Changes saved");
    });
    const status = await screen.findByRole("status");
    expect(status.className).toMatch(/data-\[starting-style\]:/);
    expect(status.className).toMatch(/data-\[ending-style\]:/);
    expect(status.className).toContain("motion-reduce:transition-none");
  });
});
