// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { Button, buttonVariants } from "../button";

afterEach(cleanup);
// jsdom has no matchMedia; FaLoader reads prefers-reduced-motion through it.
beforeAll(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});
afterAll(() => vi.unstubAllGlobals());

const VARIANTS = ["primary", "secondary", "tonal", "silver", "soft", "ghost", "outline", "link", "icon", "destructive"] as const;

describe("Button", () => {
  it("renders every variant and size without accessibility violations", async () => {
    const { container } = render(
      <div>
        {VARIANTS.map((variant) => (
          <Button key={variant} variant={variant} aria-label={variant === "icon" ? "Settings" : undefined}>
            {variant === "icon" ? <svg aria-hidden="true" /> : variant}
          </Button>
        ))}
        {(["xs", "sm", "md", "lg"] as const).map((size) => (
          <Button key={size} size={size}>
            {size}
          </Button>
        ))}
        <Button loading>Saving</Button>
        <Button shortcut="mod+k">Search</Button>
      </div>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });

  it("is primary and md by default, and exposes shadcn-compatible variants", () => {
    render(<Button>Continue</Button>);
    const button = screen.getByRole("button", { name: "Continue" });
    expect(button.dataset.variant).toBe("primary");
    expect(button.dataset.size).toBe("md");
    expect(buttonVariants({ variant: "default" })).toBe(buttonVariants({ variant: "primary" }));
  });

  it("icon is square at every size, link drops the size padding", () => {
    const square = { xs: "size-6", sm: "size-8", md: "size-10", default: "size-10", lg: "size-12" } as const;
    for (const [size, cls] of Object.entries(square)) {
      const classes = buttonVariants({ variant: "icon", size: size as keyof typeof square }).split(" ");
      expect(classes).toContain(cls);
      expect(classes).toContain("px-0");
      expect(classes.filter((c) => /^(px-[1-9]|h-\d)/.test(c))).toEqual([]);
    }
    const link = buttonVariants({ variant: "link", size: "md" }).split(" ");
    expect(link).toContain("h-auto");
    expect(link).toContain("px-1");
    expect(link).not.toContain("h-10");
    expect(link).not.toContain("px-4");
  });

  it("keeps shadcn's ghost and outline, and the stock sizes xs and icon-xs", () => {
    expect(buttonVariants({ variant: "ghost" })).toContain("bg-transparent");
    expect(buttonVariants({ variant: "outline" })).toMatch(/\bborder\b.*bg-transparent/);
    expect(buttonVariants({ variant: "soft" })).toContain("bg-accent");
    expect(buttonVariants({ size: "xs" }).split(" ")).toContain("h-6");
    expect(buttonVariants({ size: "icon-xs" }).split(" ")).toContain("size-6");
  });

  it("silver variant carries the shared silver hairline", () => {
    render(<Button variant="silver">Silver</Button>);
    expect(screen.getByRole("button").className).toContain("dahomey-silver");
  });

  it("loading: aria-busy, disabled, shows the Fa loader and ignores clicks", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: /save/i });
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("status")).toBeTruthy();
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("loading keeps the button focusable so keyboard focus is not lost", () => {
    render(<Button loading>Save</Button>);
    const button = screen.getByRole("button", { name: /save/i });
    button.focus();
    expect(document.activeElement).toBe(button);
  });

  it("disabled without loading is natively disabled", () => {
    render(<Button disabled>Off</Button>);
    expect((screen.getByRole("button") as HTMLButtonElement).disabled).toBe(true);
  });

  it("shortcut: shows the key hint, sets aria-keyshortcuts and triggers onClick", () => {
    const onClick = vi.fn();
    render(
      <Button shortcut="mod+k" onClick={onClick}>
        Search
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Search" });
    expect(button.getAttribute("aria-keyshortcuts")).toBe("Control+K");
    expect(button.querySelector("kbd")?.textContent).toBe("CtrlK");

    fireEvent.keyDown(document, { key: "k" });
    expect(onClick).not.toHaveBeenCalled();
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("shortcut: a plain key is ignored while typing in a field, a combo is not", () => {
    const onEnter = vi.fn();
    const onSave = vi.fn();
    render(
      <>
        <input aria-label="Name" />
        <Button shortcut="Enter" onClick={onEnter}>
          Continue
        </Button>
        <Button shortcut="mod+s" onClick={onSave}>
          Save
        </Button>
      </>,
    );
    const input = screen.getByRole("textbox");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onEnter).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: "s", ctrlKey: true });
    expect(onSave).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(onEnter).toHaveBeenCalledTimes(1);
  });

  it("shortcut: ignored when the button is inside an inert or hidden part of the page", () => {
    const onInert = vi.fn();
    const onHidden = vi.fn();
    render(
      <>
        <div inert>
          <Button shortcut="mod+i" onClick={onInert}>
            Behind a dialog
          </Button>
        </div>
        <div role="tabpanel" hidden>
          <Button shortcut="mod+h" onClick={onHidden}>
            In a hidden tab
          </Button>
        </div>
      </>,
    );
    fireEvent.keyDown(document.body, { key: "i", ctrlKey: true });
    fireEvent.keyDown(document.body, { key: "h", ctrlKey: true });
    expect(onInert).not.toHaveBeenCalled();
    expect(onHidden).not.toHaveBeenCalled();
  });

  it("shortcut: does nothing while loading or disabled", () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Button shortcut="Enter" loading onClick={onClick}>
        Go
      </Button>,
    );
    fireEvent.keyDown(document.body, { key: "Enter" });
    rerender(
      <Button shortcut="Enter" disabled onClick={onClick}>
        Go
      </Button>,
    );
    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(onClick).not.toHaveBeenCalled();
  });

  it("buttonVariants styles a link like a button", () => {
    render(
      <a href="https://example.com/docs" className={buttonVariants({ variant: "link" })}>
        Docs
      </a>,
    );
    const link = screen.getByRole("link", { name: "Docs" });
    expect(link.className).toContain("underline-offset-4");
  });
});
