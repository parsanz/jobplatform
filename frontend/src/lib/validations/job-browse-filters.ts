import { z } from "zod"

export const jobFilterFormSchema = z.object({
  q: z.string(),
  location: z.string(),
  skill_id: z.string(),
})

export type JobFilterFormValues = z.infer<typeof jobFilterFormSchema>
