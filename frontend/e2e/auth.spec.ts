import { expect, test } from "@playwright/test"

import {
  logoutViaUi,
  registerEmployerViaUi,
  registerSeekerViaUi,
  uniqueEmail,
} from "./helpers"

test.describe("Authentication", () => {
  test("employer can register and land on jobs page", async ({ page }) => {
    const email = uniqueEmail("ui-employer")
    await registerEmployerViaUi(page, email)
    await expect(page.getByRole("heading", { name: "آگهی‌های شغلی من" })).toBeVisible()
  })

  test("seeker can register and land on profile page", async ({ page }) => {
    const email = uniqueEmail("ui-seeker")
    await registerSeekerViaUi(page, email)
    await expect(page.getByRole("heading", { name: "پروفایل شما" })).toBeVisible()
  })

  test("logout returns to guest navigation", async ({ page }) => {
    const email = uniqueEmail("ui-employer-logout")
    await registerEmployerViaUi(page, email)
    await logoutViaUi(page)
    await expect(page.getByRole("link", { name: "ورود" })).toBeVisible()
  })
})
