import { expect, test } from "@playwright/test";

test("visitor can load the page and use the deployment status anchor", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Bleak Static Site");
  await expect(
    page.getByRole("heading", { name: "Bleak Static Site" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Deployment status" }).click();
  await expect(page).toHaveURL(/#status$/);
  await expect(
    page.getByRole("heading", { name: "Pages deploy" }),
  ).toBeVisible();
});

test("runtime JavaScript updates the status note", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("#timestamp")).toContainText(
    "Client-side JavaScript rendered successfully at",
  );
});
