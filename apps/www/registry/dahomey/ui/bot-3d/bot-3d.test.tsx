// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Bot3D } from "./bot-3d";

afterEach(cleanup);

describe("Bot3D", () => {
  it("shows the still image when WebGL is not available", async () => {
    render(<Bot3D kind="cube" label="Codeur" fallbackSrc="/bots3d/cube.png" />);
    const img = await screen.findByRole("img", { name: "Codeur" });
    await vi.waitFor(() => expect(img.querySelector("img")?.getAttribute("src")).toBe("/bots3d/cube.png"));
  });

  it("is decorative without a label, a named button with a click handler", async () => {
    const { container } = render(<Bot3D kind="orb" />);
    expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
    const onClick = vi.fn();
    render(<Bot3D kind="drone" state="listening" label="Écho" onClick={onClick} />);
    const button = screen.getByRole("button", { name: "Écho" });
    expect(button.dataset.botState).toBe("listening");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });
});
