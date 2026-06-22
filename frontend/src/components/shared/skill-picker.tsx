"use client"

import { useMemo, useState } from "react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useSkillsList } from "@/lib/api/hooks/skills/list"
import { fa } from "@/lib/i18n/fa"
import { cn } from "@/lib/utils"

type SkillPickerProps = {
  value: string[]
  onChange: (skillIds: string[]) => void
  error?: string
}

export function SkillPicker({ value, onChange, error }: SkillPickerProps) {
  const [query, setQuery] = useState("")
  const { data, isLoading, isError } = useSkillsList({ page_size: 100 })
  const skills = useMemo(() => data?.results ?? [], [data?.results])

  const filteredSkills = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) {
      return skills
    }
    return skills.filter(
      (skill) =>
        skill.name_en.toLowerCase().includes(normalized) ||
        skill.name_fa.includes(query.trim()) ||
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
      <Label>{fa.jobEditor.skillsLabel}</Label>

      {selectedSkills.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {selectedSkills.map((skill) => (
            <button
              key={skill.id}
              className="rounded-full bg-highlight px-3 py-1 text-xs font-medium text-primary"
              type="button"
              onClick={() => toggleSkill(skill.id)}
            >
              {skill.name_fa} ×
            </button>
          ))}
        </div>
      ) : null}

      <Input
        placeholder={fa.jobEditor.skillsSearchPlaceholder}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      <div
        className={cn(
          "max-h-56 overflow-y-auto rounded-lg border border-input",
          error && "border-destructive"
        )}
      >
        {isLoading ? (
          <p className="p-4 text-sm text-muted-foreground">{fa.jobEditor.skillsLoading}</p>
        ) : null}
        {isError ? (
          <p className="p-4 text-sm text-destructive">{fa.jobEditor.skillsLoadFailed}</p>
        ) : null}
        {!isLoading && !isError && filteredSkills.length === 0 ? (
          <p className="p-4 text-sm text-muted-foreground">{fa.jobEditor.skillsEmpty}</p>
        ) : null}
        {!isLoading && !isError
          ? filteredSkills.map((skill) => {
              const isSelected = value.includes(skill.id)
              return (
                <label
                  key={skill.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 border-b border-border px-4 py-3 text-sm last:border-b-0",
                    isSelected && "bg-highlight/40"
                  )}
                >
                  <input
                    checked={isSelected}
                    className="size-4 accent-primary"
                    type="checkbox"
                    onChange={() => toggleSkill(skill.id)}
                  />
                  <span>{skill.name_fa}</span>
                  <span className="text-muted-foreground">{skill.name_en}</span>
                </label>
              )
            })
          : null}
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}
