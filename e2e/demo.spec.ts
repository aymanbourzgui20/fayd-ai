import { expect, test } from "@playwright/test";

test("student can enter the demo and try the tutor", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Explorer le compte démo/i }).click();
  await expect(page.getByRole("heading", { name: "Bonjour Salma." })).toBeVisible();

  await page.getByRole("button", { name: /Ouvrir une séance/i }).click();
  const composer = page.getByRole("textbox", { name: "Ton message à Fayd" });
  await composer.fill("Je veux revoir les limites.");
  await composer.press("Enter");

  await expect(page.getByText(/Réponse simulée · Mode démo/)).toBeVisible();
  await expect(page.getByText(/aucune IA n’est appelée/)).toBeVisible();
});

test("demo remains usable at a mobile viewport without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demo");
  await expect(page.getByRole("heading", { name: "Bonjour Salma." })).toBeVisible();

  const hasNoHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(hasNoHorizontalOverflow).toBe(true);
});

test("signup screen links to the credential-free demo", async ({ page }) => {
  await page.goto("/signup");
  await expect(page.getByRole("heading", { name: "Créer mon compte" })).toBeVisible();
  await page.getByRole("link", { name: /Découvrir le compte démo/i }).click();
  await expect(page.getByText("COMPTE DÉMO")).toBeVisible();
});
