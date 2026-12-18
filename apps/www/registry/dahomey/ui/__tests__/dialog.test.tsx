// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../dialog";

afterEach(cleanup);

// `region` is a page-level rule (all content inside landmarks): it is the
// app's job, and portalled overlays render outside them by design.
const AXE_OPTIONS = { rules: { region: { enabled: false } } };

function Example({ defaultOpen }: { defaultOpen?: boolean }) {
  return (
    <Dialog defaultOpen={defaultOpen}>
      <DialogTrigger>Edit profile</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>Changes are saved when you press Save.</DialogDescription>
        </DialogHeader>
        <input aria-label="Name" defaultValue="Sêssi" />
        <DialogFooter>
          <DialogClose>Cancel</DialogClose>
          <button type="button">Save</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

describe("Dialog", () => {
  it("renders only its trigger while closed", () => {
    render(<Example />);
    expect(screen.getByRole("button", { name: "Edit profile" })).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens on click, labelled by its title and described by its description", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Edit profile" }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog.getAttribute("aria-labelledby")).toBe(screen.getByText("Edit profile", { selector: "h2" }).id);
    expect(dialog.getAttribute("aria-describedby")).toBe(
      screen.getByText("Changes are saved when you press Save.").id,
    );
  });

  it("has no axe violations when open", async () => {
    render(<Example defaultOpen />);
    await screen.findByRole("dialog");
    const results = await axe(document.body, AXE_OPTIONS);
    expect(results.violations).toEqual([]);
  });

  it("moves focus inside, traps Tab, closes on Escape and gives focus back to the trigger", async () => {
    const user = userEvent.setup();
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Edit profile" });
    await user.click(trigger);
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));

    // Tab around more times than there are tabbable elements: focus never
    // leaves. The trap's guards hand focus back asynchronously, hence waitFor.
    const visited = new Set<Element | null>();
    for (let i = 0; i < 6; i++) {
      await user.tab();
      await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
      visited.add(document.activeElement);
    }
    // It went round: input, Cancel, Save and the close button.
    expect(visited.size).toBe(4);
    await user.tab({ shift: true });
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("closes from the built-in close button, which has an accessible name", async () => {
    const user = userEvent.setup();
    render(<Example defaultOpen />);
    await screen.findByRole("dialog");
    await user.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("can hide the built-in close button", async () => {
    render(
      <Dialog defaultOpen>
        <DialogContent showCloseButton={false}>
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    await screen.findByRole("dialog");
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });

  it("animates with CSS transitions that prefers-reduced-motion switches off", async () => {
    render(<Example defaultOpen />);
    const dialog = await screen.findByRole("dialog");
    const backdrop = document.querySelector('[data-slot="dialog-overlay"]');
    for (const el of [dialog, backdrop]) {
      expect(el?.className).toMatch(/data-\[starting-style\]:opacity-0/);
      expect(el?.className).toMatch(/data-\[ending-style\]:opacity-0/);
      expect(el?.className).toContain("motion-reduce:transition-none");
    }
  });
});
