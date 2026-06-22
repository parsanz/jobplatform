"use client"

import { useEffect, useMemo, useState } from "react"
import { Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useSkillsList } from "@/lib/api/hooks/skills/list"
import { fa } from "@/lib/i18n/fa"
import { cn } from "@/lib/utils"
import type { JobBrowseFilters } from "@/lib/validations/public-jobs"

type JobFiltersBarProps = {
  filters: JobBrowseFilters & { job?: string }
  onChange: (filters: JobBrowseFilters & { job?: string }) => void
  variant?: "default" | "hero"
}

export function JobFiltersBar({ filters, onChange, variant = "default" }: JobFiltersBarProps) {
  const { data } = useSkillsList({ page_size: 100 })
  const skills = data?.results ?? []
  const [query, setQuery] = useState(filters.q ?? "")
  const [location, setLocation] = useState(filters.location ?? "")

  useEffect(() => {
    setQuery(filters.q ?? "")
    setLocation(filters.location ?? "")
  }, [filters.location, filters.q])

  const hasActiveFilters = useMemo(
    () => Boolean(filters.q || filters.location || filters.skill_id),
    [filters.location, filters.q, filters.skill_id]
  )

  const applyFilters = () => {
    onChange({
      ...filters,
      q: query.trim() || undefined,
      location: location.trim() || undefined,
      page: 1,
      job: undefined,
    })
  }

  const clearFilters = () => {
    setQuery("")
    setLocation("")
    onChange({ page: 1 })
  }

  if (variant === "hero") {
    return (
      <section className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end">
          <div className="space-y-1.5">
            <Label htmlFor="job-search">{fa.jobs.searchLabel}</Label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                className="h-11 ps-9"
                id="job-search"
                placeholder={fa.jobs.searchPlaceholder}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    applyFilters()
                  }
                }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="job-location">{fa.jobs.locationLabel}</Label>
            <Input
              className="h-11"
              id="job-location"
              placeholder={fa.jobs.locationPlaceholder}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  applyFilters()
                }
              }}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="job-skill">{fa.jobs.skillLabel}</Label>
            <select
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
              id="job-skill"
              value={filters.skill_id ?? ""}
              onChange={(event) =>
                onChange({
                  ...filters,
                  skill_id: event.target.value || undefined,
                  page: 1,
                  job: undefined,
                })
              }
            >
              <option value="">{fa.jobs.skillAll}</option>
              {skills.map((skill) => (
                <option key={skill.id} value={skill.id}>
                  {skill.name_fa}
                </option>
              ))}
            </select>
          </div>

          <Button className="h-11 w-full lg:w-auto" size="lg" type="button" onClick={applyFilters}>
            {fa.jobs.searchInJobs}
          </Button>
        </div>

        {hasActiveFilters ? (
          <div className="mt-3 flex justify-end">
            <Button size="sm" type="button" variant="ghost" onClick={clearFilters}>
              <X aria-hidden="true" className="size-4" />
              {fa.jobs.clearFilters}
            </Button>
          </div>
        ) : null}
      </section>
    )
  }

  return (
    <section className={cn("surface-card flex flex-col gap-4 p-5")}>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="job-search">{fa.jobs.searchLabel}</Label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              className="ps-9"
              id="job-search"
              placeholder={fa.jobs.searchPlaceholder}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  applyFilters()
                }
              }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="job-location">{fa.jobs.locationLabel}</Label>
          <Input
            id="job-location"
            placeholder={fa.jobs.locationPlaceholder}
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                applyFilters()
              }
            }}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="job-skill">{fa.jobs.skillLabel}</Label>
          <select
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            id="job-skill"
            value={filters.skill_id ?? ""}
            onChange={(event) =>
              onChange({
                ...filters,
                skill_id: event.target.value || undefined,
                page: 1,
              })
            }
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
        <Button type="button" onClick={applyFilters}>
          {fa.jobs.applyFilters}
        </Button>
        {hasActiveFilters ? (
          <Button type="button" variant="outline" onClick={clearFilters}>
            <X aria-hidden="true" className="size-4" />
            {fa.jobs.clearFilters}
          </Button>
        ) : null}
      </div>
    </section>
  )
}
