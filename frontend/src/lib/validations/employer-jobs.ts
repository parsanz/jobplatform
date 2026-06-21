export type EmployerJobSummary = {
  id: string
  title: string
  status: "open" | "closed"
  published_at: string | null
  location: string
  employment_type: string
}
