import { expect, test } from "@playwright/test";

test("homepage leads to the responsive product catalog", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /tri-state compounds/i })).toBeVisible();
  await page.getByRole("link", { name: /shop peptides/i }).first().click();
  await expect(page).toHaveURL(/\/shop/);
  await expect(page.getByRole("heading", { name: "Research compounds" })).toBeVisible();
  await expect(page.getByText("NAD+", { exact: true }).first()).toBeVisible();
});

test("variant-aware add to cart opens an accessible drawer", async ({ page }) => {
  await page.goto("/shop");
  await page.getByRole("button", { name: "Add to cart" }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your cart" })).toBeVisible();
  await expect(page.getByRole("link", { name: "NAD+" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});
