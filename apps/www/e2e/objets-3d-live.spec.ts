import { expect, type Locator, type Page, test } from "@playwright/test";

// With WebGL (a software renderer in headless Chromium): the model's page must stay alive. The canvas counts its frames (data-frames) and its turn (data-turn).

const frames = (canvas: Locator) => canvas.evaluate((el) => Number((el as HTMLCanvasElement).dataset.frames ?? 0));
const turn = (canvas: Locator) => canvas.evaluate((el) => Number((el as HTMLCanvasElement).dataset.turn ?? 0));

async function openGift(page: Page) {
  await page.goto("/3d/gift");
  const preview = page.getByTestId("m3d-preview");
  await expect(preview).toHaveAttribute("data-model-mode", "live");
  await expect(preview).toHaveAttribute("data-model-ready", { timeout: 20_000 });
  return { preview, canvas: preview.locator("canvas") };
}

test.describe("/3d detail view, live", () => {
  test("keeps drawing frames on its own (idle motion), and while hovered", async ({ page }) => {
    const { preview, canvas } = await openGift(page);
    const a = await frames(canvas);
    await page.waitForTimeout(1500);
    const b = await frames(canvas);
    expect(b - a, "idle frames in 1.5 s").toBeGreaterThan(8);
    await preview.hover();
    await page.waitForTimeout(1000);
    expect((await frames(canvas)) - b, "frames while hovered").toBeGreaterThan(5);
  });

  test("turns when dragged and keeps its momentum", async ({ page }) => {
    const { preview, canvas } = await openGift(page);
    expect(await turn(canvas)).toBe(0);
    // A quick drag to the right, then the turn right at release and a moment later.
    const [atRelease, later] = await preview.evaluate(async (el) => {
      const r = el.getBoundingClientRect();
      const y = r.top + r.height / 2;
      const at = (type: string, x: number) =>
        el.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 1, pointerType: "mouse", button: 0 }));
      const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
      at("pointerdown", r.left + r.width * 0.3);
      for (let i = 1; i <= 8; i++) {
        await frame();
        at("pointermove", r.left + r.width * (0.3 + i * 0.03));
      }
      at("pointerup", r.left + r.width * 0.54);
      const canvas = el.querySelector("canvas")!;
      await new Promise((resolve) => setTimeout(resolve, 120));
      const a = Number(canvas.dataset.turn);
      await new Promise((resolve) => setTimeout(resolve, 700));
      return [a, Number(canvas.dataset.turn)];
    });
    expect(atRelease, "the drag turned the model").toBeGreaterThan(10);
    expect(later, "the turn coasts on after release").toBeGreaterThan(atRelease);
    // The drag stays on the page.
    await expect(page).toHaveURL(/\/3d\/gift$/);
  });

  test("applies a material preset live and keeps animating", async ({ page }) => {
    const { canvas } = await openGift(page);
    await page.getByTestId("m3d-item").getByRole("button", { name: "Argent", exact: true }).click();
    const a = await frames(canvas);
    await page.waitForTimeout(1200);
    expect((await frames(canvas)) - a).toBeGreaterThan(6);
  });

});
