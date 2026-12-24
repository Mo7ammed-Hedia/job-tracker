import { test, expect } from "@playwright/test";
test("add, find, persist, update and roll back an application", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Add application" }).click();
  await expect(page.getByText("Enter a company.")).toBeVisible();
  await page.getByLabel("Company", { exact: true }).fill("Orchid Labs");
  await page.getByLabel("Role", { exact: true }).fill("Web Developer");
  await page.getByLabel("Date", { exact: true }).fill("2026-12-22");
  await page.getByRole("button", { name: "Add application" }).click();
  await expect(page.getByText("Application added.")).toBeVisible();
  await page.getByLabel("Search company or role").fill("Orchid");
  await expect(page).toHaveURL(/q=Orchid/);
  await page.reload();
  const link = page.getByRole("link", { name: /Web Developer.*Orchid Labs/ });
  await expect(link).toBeVisible();
  await link.click();
  await expect(
    page.getByRole("heading", { name: "Web Developer" }),
  ).toBeVisible();
  await page.getByLabel("Simulate a failed next update").check();
  await page.getByLabel("Update stage").selectOption("Interview");
  await expect(page.getByText(/previous stage was restored/)).toBeVisible();
  await expect(page.getByLabel("Update stage")).toHaveValue("Saved");
  await page.getByLabel("Update stage").selectOption("Applied");
  await expect(page.getByText("Stage saved.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Update stage")).toHaveValue("Applied");
  await page.goto("/jobs/missing-id");
  await expect(
    page.getByRole("heading", { name: "Application not found" }),
  ).toBeVisible();
});
