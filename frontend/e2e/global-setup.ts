const API_URL = process.env.PLAYWRIGHT_API_URL ?? "http://localhost:8000/api/v1"

export default async function globalSetup() {
  const apiResponse = await fetch(`${API_URL}/health/`)

  if (!apiResponse.ok) {
    throw new Error(
      `Backend not reachable at ${API_URL}. Start it with: cd backend && python manage.py runserver`
    )
  }
}
