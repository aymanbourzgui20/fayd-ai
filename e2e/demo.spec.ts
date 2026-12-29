import { expect, test } from "@playwright/test";

test("student can enter the demo and try the tutor", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Explorer le compte démo/i }).click();
  await expect(page.getByRole("heading", { name: "Bonjour Salma." })).toBeVisible({
    timeout: 30_000,
  });

  await page.getByRole("button", { name: /Ouvrir une séance/i }).click();
  const composer = page.getByRole("textbox", { name: "Ton message à Fayd" });
  await composer.fill("Je veux revoir les limites.");
  await composer.press("Enter");

  await expect(page.getByText(/Réponse simulée · Mode démo/)).toBeVisible();
  await expect(page.getByText(/aucune IA n’est appelée/)).toBeVisible();
});

test("student can learn, review flashcards, and solve an exercise with Fayd in demo", async ({
  page,
}) => {
  await page.goto("/demo");
  await expect(page.getByRole("heading", { name: "Bonjour Salma." })).toBeVisible({
    timeout: 30_000,
  });

  await page.getByRole("button", { name: /Leçons & Mémoire/i }).click();
  await expect(page.getByRole("heading", { name: "Limites et continuité" })).toBeVisible();

  await page.getByRole("tab", { name: /Mémoriser/i }).click();
  await page.getByRole("button", { name: "Afficher la réponse" }).click();
  await page.getByRole("button", { name: "Acquis" }).click();

  await page.getByRole("tab", { name: /S’exercer/i }).click();
  await page.getByLabel(/Ta réponse numérique pour Prolongement par continuité/i).fill("6");
  await page.getByRole("button", { name: "Vérifier" }).nth(1).click();
  await expect(page.getByText(/Bravo, la valeur est juste/i)).toBeVisible();

  await page
    .getByRole("button", { name: /Aide de Fayd/i })
    .first()
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Un indice" }).click();
  await expect(page.getByRole("dialog").getByText(/Réponse simulée · Mode démo/)).toBeVisible();
});

test("demo remains usable at a mobile viewport without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demo");
  await expect(page.getByRole("heading", { name: "Bonjour Salma." })).toBeVisible({
    timeout: 30_000,
  });

  const hasNoHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(hasNoHorizontalOverflow).toBe(true);
});

test("signup screen links to the credential-free demo", async ({ page }) => {
  await page.goto("/signup");
  await expect(page.getByRole("heading", { name: "Créer mon compte" })).toBeVisible({
    timeout: 15_000,
  });
  await page.getByRole("link", { name: /Découvrir le compte démo/i }).click();
  await expect(page.getByText("COMPTE DÉMO")).toBeVisible({ timeout: 15_000 });
});
