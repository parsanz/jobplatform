"use client"

import { useEffect, useMemo, useState } from "react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { apiClient } from "@/lib/api/client"
import { fa } from "@/lib/i18n/fa"
import { cn } from "@/lib/utils"

type Skill = {
  id: string
  name_en: string
  name_fa: string
  slug: string
}

type SkillsResponse = {
  results: Skill[]
}

type SkillPickerProps = {
  value: string[]
  onChange: (skillIds: string[]) => void
  error?: string
}

export function SkillPicker({ value, onChange, error }: SkillPickerProps) {
  const [skills, setSkills] = useState<Skill[]>([])
  const [query, setQuery] = useState("")
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    async function loadSkills() {
      try {
        const response = await apiClient.get<SkillsResponse>("/skills/", {
          params: { page_size: 100 },
        })
        if (isMounted) {
          setSkills(response.data.results)
        }
      } catch {
        if (isMounted) {
          setLoadError(fa.jobEditor.skillsLoadFailed)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadSkills()

    return () => {
      isMounted = false
    }
  }, [])

  const filteredSkills = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) {
      return skills
    }
    return skills.filter(
      (skill) =>
        skill.name_fa.toLowerCase().includes(normalized) ||
        skill.name_en.toLowerCase().includes(normalized) ||
        skill.slug.toLowerCase().includes(normalized)
    )
  }, [query, skills])

  const selectedSkills = useMemo(
    () => skills.filter((skill) => value.includes(skill.id)),
    [skills, value]
  )

  const toggleSkill = (skillId: string) => {
    if (value.includes(skillId)) {
      onChange(value.filter((id) => id !== skillId))
      return
    }
    onChange([...value, skillId])
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <Label htmlFor="skill-search">{fa.jobEditor.skillsLabel}</Label>
        <Input
          aria-controls="skill-picker-list"
          id="skill-search"
          onChange={(event) => setQuery(event.target.value)}
          placeholder={fa.jobEditor.skillsSearchPlaceholder}
          value={query}
        />
      </div>

      {selectedSkills.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {selectedSkills.map((skill) => (
            <button
              className="rounded-full border border-primary/25 bg-highlight px-3 py-1 text-sm text-primary"
              key={skill.id}
              onClick={() => toggleSkill(skill.id)}
              type="button"
            >
              {skill.name_fa}
            </button>
          ))}
        </div>
      ) : null}

      {loadError ? <p className="text-sm text-destructive">{loadError}</p> : null}
      {isLoading ? (
        <p className="text-sm text-muted-foreground">{fa.jobEditor.skillsLoading}</p>
      ) : (
        <div
          className="max-h-56 overflow-y-auto rounded-xl border border-primary/15 bg-card p-2"
          id="skill-picker-list"
        >
          {filteredSkills.length === 0 ? (
            <p className="px-2 py-3 text-sm text-muted-foreground">{fa.jobEditor.skillsEmpty}</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {filteredSkills.map((skill) => {
                const isSelected = value.includes(skill.id)
                return (
                  <li key={skill.id}>
                    <button
                      aria-pressed={isSelected}
                      className={cn(
                        "flex w-full items-center justify-between rounded-lg px-3 py-2 text-start text-sm transition-colors",
                        isSelected
                          ? "bg-primary/10 text-primary"
                          : "hover:bg-highlight text-foreground"
                      )}
                      onClick={() => toggleSkill(skill.id)}
                      type="button"
                    >
                      <span>{skill.name_fa}</span>
                      <span className="text-xs text-muted-foreground" dir="ltr">
                        {skill.name_en}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}
