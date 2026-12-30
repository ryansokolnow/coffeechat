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

test("filters and theme persist through review and reload", async ({
  page,
}) => {
  await page.goto("/");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Dark mode");
  await click("Review");
  await expect(page.locator(".contact")).toHaveCount(3);
  await click("Approve draft");
  await click("Approved");
  await expect(page.locator(".contact")).toHaveCount(1);
  await page.reload();
  await expect(page.getByRole("button", { name: "Light mode" })).toBeVisible();
  await click("New");
  await expect(page.locator(".contact")).toHaveCount(2);
});
test("Google connection resets approval and only explicit export writes a draft", async ({
  page,
}) => {
  const calls = [];
  await page.route("https://accounts.google.com/gsi/client", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `window.google={accounts:{oauth2:{
 initTokenClient:({callback})=>({requestAccessToken:()=>callback({access_token:'fake-in-memory',expires_in:3600})}),
 hasGrantedAllScopes:()=>true,revoke:()=>{}
 }}}`,
    }),
  );
  await page.route("https://www.googleapis.com/oauth2/v3/userinfo", (route) =>
    route.fulfill({
      json: { email: "student@example.com", email_verified: true },
    }),
  );
  await page.route("https://gmail.googleapis.com/**", (route) => {
    calls.push(route.request().url());
    return route.fulfill({ json: { id: "draft1" } });
  });
  await page.goto("/");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Approve draft");
  await click("Gmail");
  await click("Continue with Google");
  await expect(page.getByText("student@example.com")).toBeVisible();
  await expect(page.getByText("Save to Gmail")).toHaveCount(0);
  await click("Approve draft");
  expect(calls).toHaveLength(0);
  await click("Save to Gmail");
  await expect(
    page.getByRole("button", { name: "Saved to Gmail" }),
  ).toBeDisabled();
  expect(calls).toEqual([
    "https://gmail.googleapis.com/gmail/v1/users/me/drafts",
  ]);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    "fake-in-memory",
  );
  await page.getByLabel("Email body").fill("Revision");
  await expect(page.getByText("Approve draft")).toBeVisible();
  await click("Connected");
  await click("Disconnect Gmail");
  await expect(
    page.getByRole("button", { name: "Gmail", exact: true }),
  ).toBeVisible();
});
