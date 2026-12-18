// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";

import { Model3D, renderModel3DPng } from "./model-3d";

afterEach(cleanup);

// jsdom has no WebGL: every model takes the picture path, and three.js is never loaded.
describe("Model3D without WebGL", () => {
  it("shows its picture, named by its label", async () => {
    render(<Model3D src="/3d/gift.glb" fallbackSrc="/3d/gift.png" label="Cadeau" />);
    const figure = screen.getByRole("img", { name: "Cadeau" });
    await vi.waitFor(() => expect(figure.dataset.modelMode).toBe("fallback"));
    expect(figure.querySelector("img")?.getAttribute("src")).toBe("/3d/gift.png");
    expect(figure.querySelector("canvas")).toBeNull();
  });

  it("is decorative without a label, and not focusable", () => {
    const { container } = render(<Model3D src="/3d/orb.glb" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.tabIndex).toBe(-1);
  });

  it("is focusable when named and interactive, not when still", () => {
    render(<Model3D src="/3d/orb.glb" label="Orbe" />);
    expect(screen.getByRole("img", { name: "Orbe" }).tabIndex).toBe(0);
    cleanup();
    render(<Model3D src="/3d/orb.glb" label="Orbe" interactive={false} />);
    expect(screen.getByRole("img", { name: "Orbe" }).tabIndex).toBe(-1);
  });

  it("takes any CSS size", () => {
    render(<Model3D src="/3d/orb.glb" label="Orbe" size="100%" />);
    expect(screen.getByRole("img", { name: "Orbe" }).style.width).toBe("100%");
  });

  it("does not turn a drag into a click on what holds it", () => {
    const onClick = vi.fn();
    render(
      <button type="button" onClick={onClick}>
        <Model3D src="/3d/orb.glb" />
      </button>,
    );
    const el = screen.getByRole("button").firstElementChild as HTMLElement;
    fireEvent.pointerDown(el, { button: 0, clientX: 0, pointerId: 1 });
    fireEvent.pointerMove(el, { clientX: 40, pointerId: 1 });
    fireEvent.pointerUp(el, { clientX: 40, pointerId: 1 });
    fireEvent.click(el);
    expect(onClick).not.toHaveBeenCalled();
    fireEvent.pointerDown(el, { button: 0, clientX: 0, pointerId: 1 });
    fireEvent.pointerUp(el, { clientX: 0, pointerId: 1 });
    fireEvent.click(el);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("exports no PNG", async () => {
    await expect(renderModel3DPng({ src: "/3d/orb.glb", colors: { primary: "#c4521a", brand2: "#6f60e6", brand3: "#3d9a8b" } }, 512)).resolves.toBeNull();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <Model3D src="/3d/gift.glb" fallbackSrc="/3d/gift.png" label="Cadeau" />
        <Model3D src="/3d/orb.glb" fallbackSrc="/3d/orb.png" />
      </div>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });
});
