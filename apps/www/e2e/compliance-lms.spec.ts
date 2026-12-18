import { expect, test } from "@playwright/test";

test.describe("Conformité et formation", () => {
  test("the catalogue shows the six items and their live demos", async ({ page }) => {
    await page.goto("/conformite-formation");
    await expect(page.getByRole("heading", { level: 1, name: "Conformité et formation" })).toBeVisible();
    for (const slug of ["control-list", "soa-table", "trust-center", "scorm-player", "quiz", "lesson-player"]) await expect(page.getByTestId(`cl-demo-${slug}`).locator(`[data-slot="${slug}"]`)).toBeVisible({ timeout: 30_000 });
  });

  test("the SCORM package runs sandboxed, reports through the runtime and moves on", async ({ page }) => {
    await page.goto("/conformite-formation/scorm-player");
    const player = page.locator('[data-slot="scorm-player"]');
    const frame = player.locator("iframe");
    await expect(frame).toBeAttached({ timeout: 30_000 });
    await expect(frame).toHaveAttribute("sandbox", "allow-scripts allow-forms");
    const content = page.frameLocator('[data-slot="scorm-player"] iframe');
    await expect(content.getByRole("heading", { name: "Repérer un message piégé" })).toBeVisible({ timeout: 30_000 });
    // The package cannot reach the page: its origin is opaque.
    expect(await frame.evaluate((f: HTMLIFrameElement) => { try { return Boolean(f.contentDocument); } catch { return false; } })).toBe(false);
    for (const id of ["sender", "urgency", "link"]) await content.locator(`[data-id="${id}"]`).click();
    await expect(player.getByText("Terminé")).toBeVisible();
    await content.getByRole("button", { name: "Chapitre suivant" }).click();
    await expect(content.getByRole("heading", { name: "Vérifier un lien" })).toBeVisible();
    await expect(player.getByText("2 / 3")).toBeVisible();
  });

  test("the quiz says nothing about the right answer before it is checked", async ({ page }) => {
    await page.goto("/conformite-formation/quiz");
    const quiz = page.locator('[data-slot="quiz"]');
    await expect(quiz.getByText("Sur quel lac Ganvié est-elle bâtie ?")).toBeVisible({ timeout: 30_000 });
    expect(await quiz.innerHTML()).not.toMatch(/bonne réponse|Ganvié s'étend/);
    await quiz.getByText("Le lac Nokoué").click();
    await expect(quiz.getByRole("radio", { name: "Le lac Nokoué" })).toBeChecked();
    await quiz.getByRole("button", { name: "Valider" }).click();
    await expect(quiz.getByText("Ganvié s'étend sur le lac Nokoué.")).toBeVisible();
  });
});
