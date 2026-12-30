import { test, expect } from "@playwright/test";
test("custom voice, review, reload and revoke", async ({ page }) => {
  await page.goto("/");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("My voice");
  await page.getByLabel("Your name").fill("Pat");
  await click("Save voice");
  await click("Add contact");
  for (const [name, value] of Object.entries({
    name: "Sam Lee",
    firm: "Sample Finance",
    role: "Analyst",
    email: "sam@example.com",
    link: "https://www.linkedin.com/in/example",
  }))
    await page.locator("[name=" + name + "]").fill(value);
  await click("Create draft");
  const body = page.getByLabel("Email body");
  await expect(body).toHaveValue(/Pat$/);
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await click("Approve draft");
  await page.reload();
  await expect(page.getByText("Open in mail")).toBeVisible();
  await body.fill("Edited after approval");
  await expect(page.getByText("Open in mail")).toHaveCount(0);
  await click("Remove samples");
  await click("Delete");
  await expect(page.locator(".contact")).toHaveCount(1);
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBe(true);
});
