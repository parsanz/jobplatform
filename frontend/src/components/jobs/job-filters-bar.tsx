"use client"

import { useEffect, useMemo, useState } from "react"
import { Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { apiClient } from "@/lib/api/client"
import { fa } from "@/lib/i18n/fa"
import type { JobBrowseFilters } from "@/lib/validations/public-jobs"

type Skill = {
  id: string
  name_en: string
  name_fa: string
  slug: string
}

type SkillsResponse = {
  results: Skill[]
}

type JobFiltersBarProps = {
  filters: JobBrowseFilters
  onChange: (filters: JobBrowseFilters) => void
}

export function JobFiltersBar({ filters, onChange }: JobFiltersBarProps) {
  const [skills, setSkills] = useState<Skill[]>([])
  const [query, setQuery] = useState(filters.q ?? "")
  const [location, setLocation] = useState(filters.location ?? "")

  useEffect(() => {
    setQuery(filters.q ?? "")
    setLocation(filters.location ?? "")
  }, [filters.location, filters.q])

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
          setSkills([])
        }
      }
    }

    void loadSkills()

    return () => {
      isMounted = false
    }
  }, [])

  const hasActiveFilters = useMemo(
    () => Boolean(filters.q || filters.location || filters.skill_id),
    [filters.location, filters.q, filters.skill_id]
  )

  const applyFilters = () => {
    onChange({
      q: query.trim() || undefined,
      location: location.trim() || undefined,
      skill_id: filters.skill_id,
      page: 1,
    })
  }

  const clearFilters = () => {
    setQuery("")
    setLocation("")
    onChange({ page: 1 })
  }

  return (
    <section className="surface-card flex flex-col gap-4 p-4">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="job-search">{fa.jobs.searchLabel}</Label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-primary"
            />
            <Input
              className="ps-9"
              id="job-search"
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  applyFilters()
                }
              }}
              placeholder={fa.jobs.searchPlaceholder}
              value={query}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="job-location">{fa.jobs.locationLabel}</Label>
          <Input
            id="job-location"
            onChange={(event) => setLocation(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                applyFilters()
              }
            }}
            placeholder={fa.jobs.locationPlaceholder}
            value={location}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="job-skill">{fa.jobs.skillLabel}</Label>
          <select
            className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            id="job-skill"
            onChange={(event) =>
              onChange({
                ...filters,
                skill_id: event.target.value || undefined,
                page: 1,
              })
            }
            value={filters.skill_id ?? ""}
          >
            <option value="">{fa.jobs.skillAll}</option>
            {skills.map((skill) => (
              <option key={skill.id} value={skill.id}>
                {skill.name_fa}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={applyFilters} type="button">
          {fa.jobs.applyFilters}
        </Button>
        {hasActiveFilters ? (
          <Button onClick={clearFilters} type="button" variant="outline">
            <X aria-hidden="true" className="size-4" />
            {fa.jobs.clearFilters}
          </Button>
        ) : null}
      </div>
    </section>
  )
}
