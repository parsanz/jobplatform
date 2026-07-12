import { expect, test } from "@playwright/test"

import { seedEmployerSession } from "./helpers"

test.describe("Employer job publishing", () => {
  test("employer can publish a job and see it in the list", async ({ page, request }) => {
    await seedEmployerSession(page, request)
    await page.goto("/employer/jobs/new")

    await page.locator("#title").fill("توسعه‌دهنده بک‌اند")
    await page.locator("#description_md").fill("ساخت API با Django و PostgreSQL.")
    await page.locator("#location").fill("تهران")

    await expect(page.getByText("در حال بارگذاری مهارت‌ها...")).toBeHidden()
    await page.locator("#skill-picker-list button").first().click()

    await page.getByRole("button", { name: "انتشار آگهی" }).click()
    await page.waitForURL(/\/employer\/jobs$/, { timeout: 30_000 })

    await expect(page.getByRole("heading", { name: "توسعه‌دهنده بک‌اند" })).toBeVisible()
    await expect(page.getByText("باز")).toBeVisible()
  })

  test("employer can open company profile page", async ({ page, request }) => {
    await seedEmployerSession(page, request)
    await page.goto("/employer/company")
    await expect(page.getByRole("heading", { name: "اطلاعات شرکت" })).toBeVisible()
    await expect(page.locator("#name")).toBeVisible()
  })
})
