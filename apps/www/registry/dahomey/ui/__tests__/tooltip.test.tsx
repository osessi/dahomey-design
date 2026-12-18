// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../tooltip";

afterEach(cleanup);

// `region` is a page-level rule (all content inside landmarks): it is the
// app's job, and portalled overlays render outside them by design.
const AXE_OPTIONS = { rules: { region: { enabled: false } } };

function Example(props: { defaultOpen?: boolean }) {
  return (
    <TooltipProvider>
      <Tooltip {...props}>
        <TooltipTrigger>Copy</TooltipTrigger>
        <TooltipContent>Copy to clipboard</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

describe("Tooltip", () => {
  it("renders the trigger and no tooltip at rest", () => {
    render(<Example />);
    expect(screen.getByRole("button", { name: "Copy" })).toBeTruthy();
    expect(screen.queryByText("Copy to clipboard")).toBeNull();
  });

  it("shows on keyboard focus and hides on Escape", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Copy" }));
    const tip = await screen.findByText("Copy to clipboard");
    expect(tip.closest('[data-slot="tooltip-content"]')).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByText("Copy to clipboard")).toBeNull());
  });

  it("shows on hover", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.hover(screen.getByRole("button", { name: "Copy" }));
    expect(await screen.findByText("Copy to clipboard")).toBeTruthy();
  });

  it("has no axe violations when open", async () => {
    render(<Example defaultOpen />);
    await screen.findByText("Copy to clipboard");
    const results = await axe(document.body, AXE_OPTIONS);
    expect(results.violations).toEqual([]);
  });

  it("animates with CSS transitions that prefers-reduced-motion switches off", async () => {
    render(<Example defaultOpen />);
    const popup = (await screen.findByText("Copy to clipboard")).closest('[data-slot="tooltip-content"]');
    expect(popup?.className).toMatch(/data-\[starting-style\]:opacity-0/);
    expect(popup?.className).toContain("motion-reduce:transition-none");
  });
});
