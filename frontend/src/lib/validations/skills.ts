export type Skill = {
  id: string
  name_en: string
  name_fa: string
  slug: string
}

export type SkillsResponse = {
  results: Skill[]
}

export type SkillsListParams = {
  q?: string
  page_size?: number
}
