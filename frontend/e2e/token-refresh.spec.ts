import { expect, test } from "@playwright/test"

import { invalidateAccessToken, seedEmployerSession } from "./helpers"

test.describe("Token refresh", () => {
  test("refreshes expired access token and loads protected data", async ({ page, request }) => {
    await seedEmployerSession(page, request)
    await invalidateAccessToken(page)

    const jobsResponse = page.waitForResponse(
      (response) =>
        response.url().includes("/me/jobs/") && response.request().method() === "GET"
    )
    await page.goto("/employer/jobs")
    const response = await jobsResponse
    expect(response.ok()).toBeTruthy()
    await expect(page.getByRole("heading", { name: "آگهی‌های شغلی من" })).toBeVisible()
  })
})
