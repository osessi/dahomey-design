import { readFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { SIGN_COUNT } from "../lib/sign/count";
import { SIGN_COMPONENTS, SIGN_FAMILIES } from "../lib/sign/meta";

const axePath = require.resolve("axe-core/axe.min.js");

async function axeViolations(page: Page) {
  await page.addScriptTag({ path: axePath });
  return page.evaluate(async () => {
    // @ts-expect-error axe is injected above
    const result = await window.axe.run(document, { resultTypes: ["violations"] });
    return result.violations.map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

/** Draws a signature-like stroke across a canvas with the mouse. */
async function scribble(page: Page, canvas: Locator) {
  const box = (await canvas.boundingBox())!;
  const x0 = box.x + box.width * 0.15;
  const y0 = box.y + box.height * 0.6;
  await page.mouse.move(x0, y0);
  await page.mouse.down();
  for (let i = 1; i <= 40; i++) {
    const t = i / 40;
    await page.mouse.move(x0 + t * box.width * 0.7, y0 - Math.sin(t * Math.PI * 3) * box.height * 0.22);
  }
  await page.mouse.up();
}

/** Adopts a drawn signature in the open dialog. */
async function drawAndAdopt(page: Page) {
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const canvas = dialog.getByTestId("signature-canvas");
  await expect(canvas).toBeVisible();
  await page.waitForTimeout(400); // the dialog has landed
  await scribble(page, canvas);
  await dialog.getByTestId("signature-adopt").click();
  await expect(dialog).toBeHidden();
}

/** Fills every field of the recipient whose turn it is, then finishes. */
async function signTurn(page: Page) {
  const flow = page.locator('[data-slot="signing-flow"]');
  await expect(flow.getByTestId("pdf-page").first()).toBeVisible();
  for (let guard = 0; guard < 8; guard++) {
    if (await flow.getByTestId("signing-finish").isEnabled()) break;
    await flow.getByTestId("signing-next").click();
    const field = page.locator(":focus");
    await expect(field).toHaveAttribute("data-testid", "sign-field");
    const kind = await field.getAttribute("data-kind");
    if (kind === "text") await field.fill("Gérante");
    else {
      await field.click();
      if (kind === "signature" || kind === "initials") {
        if (await page.getByRole("dialog").isVisible().catch(() => false)) await drawAndAdopt(page);
      }
    }
    await expect(field).toHaveAttribute("data-filled", "true");
  }
  await expect(flow.getByTestId("signing-remaining")).toHaveText("Prêt à terminer");
  await flow.getByTestId("signing-finish").click();
}

test.describe("signature catalogue", () => {
  test("lists the four families with their demos and links every component", async ({ page }) => {
    await page.goto("/signature");
    await expect(page.getByRole("heading", { level: 1, name: "Signature et émargement" })).toBeVisible();
    for (const f of SIGN_FAMILIES) await expect(page.getByTestId(`sign-section-${f}`)).toBeVisible();
    for (const item of SIGN_COMPONENTS) await expect(page.getByRole("link", { name: new RegExp(item.title) }).first()).toHaveAttribute("href", `/signature/${item.slug}`);
    const entry = page.locator("#docs-sidebar").getByTestId("nav-group-par-source").getByRole("link", { name: /^Signature et émargement/ });
    await expect(entry).toContainText(String(SIGN_COUNT));
    await expect(page.getByTestId("nav-group-par-source")).toContainText("Signature et émargement");
  });

  test("an item page shows the live demo and the install command", async ({ page }) => {
    await page.goto("/signature/qr-card");
    await expect(page.getByRole("heading", { level: 1, name: "Carte QR" })).toBeVisible();
    await expect(page.getByTestId("sign-install")).toContainText("@dahomey/qr-card");
    await expect(page.getByRole("button", { name: /Afficher en grand/ })).toBeVisible();
  });

  test("the pdf.js worker loads and the viewer renders the sample's pages", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/signature/pdf-viewer");
    const pages = page.getByTestId("pdf-page");
    await expect(pages).toHaveCount(2);
    await expect(pages.first().locator("canvas[data-drawn]")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("pdf-page-indicator")).toHaveText("1 / 2");
    expect(errors).toEqual([]);
  });

  test("document verification: a valid code is stamped, an unknown one refused", async ({ page }) => {
    await page.goto("/signature/document-verify");
    await page.getByTestId("verify-input").fill("att-2026-0412");
    await page.getByTestId("verify-submit").click();
    await expect(page.getByTestId("verify-verdict")).toHaveAttribute("data-status", "valid");
    await expect(page.getByText("Document authentique")).toBeVisible();
    await page.getByTestId("verify-input").fill("XYZ");
    await page.getByTestId("verify-submit").click();
    await expect(page.getByTestId("verify-verdict")).toHaveAttribute("data-status", "unknown");
  });
});

test("full flow: sample → recipients → place a field → both sign → download the signed PDF", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/signature");
  const studio = page.getByTestId("sign-studio");
  await studio.scrollIntoViewIfNeeded();

  // 1. Document
  await studio.getByTestId("studio-sample").click();
  await expect(studio.getByTestId("studio-doc-name")).toHaveText("accord-de-prestation.pdf");
  await studio.getByTestId("studio-next").click();

  // 2. Recipients: the two defaults, in signing order.
  await expect(studio.getByTestId("studio-title")).toHaveText("Les destinataires");
  await expect(studio.locator("[data-recipient]")).toHaveCount(2);
  await studio.getByTestId("studio-next").click();

  // 3. Fields: the sample comes with four; drag Awa's initials onto page 1.
  await expect(studio.getByTestId("studio-title")).toHaveText("Les champs");
  await expect(studio.getByTestId("field-box")).toHaveCount(4);
  const palette = studio.getByTestId("palette-initials");
  const firstPage = studio.getByTestId("pdf-page").first();
  await expect(firstPage).toBeVisible();
  // Palette and page both on screen: the palette near the top of the window.
  await palette.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 90));
  const from = (await palette.boundingBox())!;
  const to = (await firstPage.boundingBox())!;
  const dropY = Math.min(to.y + to.height * 0.4, 860);
  expect(dropY).toBeGreaterThan(to.y + 10);
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2 + 20, from.y + from.height / 2 + 5, { steps: 4 });
  await page.mouse.move(to.x + to.width * 0.7, dropY, { steps: 12 });
  await page.mouse.up();
  await expect(studio.getByTestId("field-box")).toHaveCount(5);
  await expect(studio.getByTestId("field-count")).toHaveText("5 champs");
  // Nudge it with the keyboard: it stays selected and focusable.
  await studio.locator('[data-field-kind="initials"] [data-testid="field-box"]').focus();
  await page.keyboard.press("ArrowRight");
  await studio.getByTestId("studio-next").click();

  // 4. Awa signs (three fields), then Koffi (two).
  await expect(studio.getByTestId("studio-title")).toHaveText("Au tour de Awa Dossou");
  await signTurn(page);
  await expect(studio.getByTestId("studio-title")).toHaveText("Au tour de Koffi Mensah");
  await signTurn(page);

  // 5. Completed: the envelope and the signed PDF.
  await expect(studio.getByTestId("studio-title")).toHaveText("Document signé");
  await expect(studio.getByTestId("envelope-state")).toContainText("Terminé");
  const [download] = await Promise.all([page.waitForEvent("download"), studio.getByTestId("studio-download").click()]);
  expect(download.suggestedFilename()).toBe("accord-de-prestation-signe.pdf");
  const doc = await PDFDocument.load(readFileSync((await download.path())!), { updateMetadata: false });
  expect(doc.getPageCount()).toBe(3); // two pages and the certificate
  expect(doc.getTitle()).toBe("accord-de-prestation (signé)");
});

for (const scheme of ["dark", "light"] as const) {
  for (const width of [1280, 390]) {
    test(`no axe violations, ${scheme}, ${width}px`, async ({ browser }) => {
      test.setTimeout(120_000);
      const context = await browser.newContext({ colorScheme: scheme, viewport: { width, height: 900 } });
      const page = await context.newPage();
      for (const path of ["/signature", "/signature/signing-flow", "/signature/attendance-sheet", "/signature/recipients-editor", "/signature/pdf-field-editor", "/signature/envelope-status", "/signature/document-verify"]) {
        await page.goto(path);
        await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
        // Mount every lazy demo, then let entrances settle.
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 600) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 120));
          }
          window.scrollTo(0, 0);
        });
        await page.waitForTimeout(1500);
        expect(await axeViolations(page), path).toEqual([]);
      }
      await context.close();
    });
  }
}
