import { expect, type APIRequestContext, type Page } from "@playwright/test"

export const STRONG_PASSWORD = "StrongPass123!"
export const API_URL = process.env.PLAYWRIGHT_API_URL ?? "http://localhost:8000/api/v1"

export function uniqueEmail(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`
}

type AuthPayload = {
  access: string
  refresh: string
  user: {
    id: string
    email: string
    role: "job_seeker" | "employer"
  }
}

async function registerEmployerViaApi(
  request: APIRequestContext,
  email: string,
  companyName = "Test Corp"
) {
  const response = await request.post(`${API_URL}/auth/register/employer/`, {
    data: {
      email,
      company_name: companyName,
      password: STRONG_PASSWORD,
      password_confirm: STRONG_PASSWORD,
    },
  })
  expect(response.ok()).toBeTruthy()
  return (await response.json()) as AuthPayload & { company: { name: string } }
}

async function registerSeekerViaApi(
  request: APIRequestContext,
  email: string,
  fullName = "کارجو تست"
) {
  const response = await request.post(`${API_URL}/auth/register/seeker/`, {
    data: {
      email,
      full_name: fullName,
      password: STRONG_PASSWORD,
      password_confirm: STRONG_PASSWORD,
    },
  })
  expect(response.ok()).toBeTruthy()
  return (await response.json()) as AuthPayload
}

export async function seedEmployerSession(
  page: Page,
  request: APIRequestContext,
  email = uniqueEmail("e2e-employer")
) {
  const body = await registerEmployerViaApi(request, email)
  await loginEmployerViaUi(page, email)
  return { email, ...body }
}

export async function seedSeekerSession(
  page: Page,
  request: APIRequestContext,
  email = uniqueEmail("e2e-seeker")
) {
  const body = await registerSeekerViaApi(request, email)
  await loginSeekerViaUi(page, email)
  return { email, ...body }
}

export async function registerEmployerViaUi(page: Page, email: string, companyName = "Test Corp") {
  await page.goto("/register/employer")
  await page.locator("#company_name").fill(companyName)
  await page.locator("#email").fill(email)
  await page.locator("#password").fill(STRONG_PASSWORD)
  await page.locator("#password_confirm").fill(STRONG_PASSWORD)

  const registerResponse = page.waitForResponse(
    (response) =>
      response.url().includes("/auth/register/employer/") &&
      response.request().method() === "POST"
  )
  await page.getByRole("button", { name: "ایجاد حساب کارفرما" }).click()
  const response = await registerResponse
  expect(response.ok()).toBeTruthy()
  await expect(page).toHaveURL(/\/employer\/jobs/, { timeout: 30_000 })
}

export async function registerSeekerViaUi(
  page: Page,
  email: string,
  fullName = "کارجو تست"
) {
  await page.goto("/register/seeker")
  await page.locator("#full_name").fill(fullName)
  await page.locator("#email").fill(email)
  await page.locator("#password").fill(STRONG_PASSWORD)
  await page.locator("#password_confirm").fill(STRONG_PASSWORD)

  const registerResponse = page.waitForResponse(
    (response) =>
      response.url().includes("/auth/register/seeker/") &&
      response.request().method() === "POST"
  )
  await page.getByRole("button", { name: "ایجاد حساب" }).click()
  const response = await registerResponse
  expect(response.ok()).toBeTruthy()
  await expect(page).toHaveURL(/\/seeker\/profile/, { timeout: 30_000 })
}

export async function loginEmployerViaUi(page: Page, email: string) {
  await page.goto("/login")
  await page.locator("#email").fill(email)
  await page.locator("#password").fill(STRONG_PASSWORD)

  const loginResponse = page.waitForResponse(
    (response) =>
      response.url().includes("/auth/login/") && response.request().method() === "POST"
  )
  await page.getByRole("button", { name: "ورود" }).click()
  const response = await loginResponse
  expect(response.ok()).toBeTruthy()
  await expect(page).toHaveURL(/\/employer\/jobs/, { timeout: 30_000 })
}

export async function loginSeekerViaUi(page: Page, email: string) {
  await page.goto("/login")
  await page.locator("#email").fill(email)
  await page.locator("#password").fill(STRONG_PASSWORD)

  const loginResponse = page.waitForResponse(
    (response) =>
      response.url().includes("/auth/login/") && response.request().method() === "POST"
  )
  await page.getByRole("button", { name: "ورود" }).click()
  const response = await loginResponse
  expect(response.ok()).toBeTruthy()
  await expect(page).toHaveURL(/\/seeker\/profile/, { timeout: 30_000 })
}

export async function logoutViaUi(page: Page) {
  await page.getByRole("button", { name: "خروج" }).click()
  await expect(page).toHaveURL("/")
}

export async function invalidateAccessToken(page: Page) {
  await page.evaluate(() => {
    const raw = sessionStorage.getItem("jobplatform-auth")
    if (!raw) {
      return
    }
    const parsed = JSON.parse(raw) as {
      state: { accessToken: string; refreshToken: string; user: unknown }
      version: number
    }
    parsed.state.accessToken = "invalid-access-token"
    sessionStorage.setItem("jobplatform-auth", JSON.stringify(parsed))
  })
  await page.reload()
  await expect(page.getByRole("link", { name: "آگهی‌های من" })).toBeVisible({ timeout: 15_000 })
}
