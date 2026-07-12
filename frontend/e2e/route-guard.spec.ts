import { expect, test } from "@playwright/test"

import { seedEmployerSession } from "./helpers"

test.describe("Route guards", () => {
  test("employer hitting seeker route is redirected with toast", async ({ page, request }) => {
    await seedEmployerSession(page, request)
    await page.goto("/seeker/profile")

    await expect(page).toHaveURL(/\/employer\/jobs/, { timeout: 15_000 })
    await expect(page.getByText("شما به این صفحه دسترسی ندارید.")).toBeVisible()
  })
})
