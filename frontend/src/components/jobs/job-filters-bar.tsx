"use client"

import { useEffect, useMemo, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useSkillsList } from "@/lib/api/hooks/skills/list"
import { fa } from "@/lib/i18n/fa"
import { cn } from "@/lib/utils"
import {
  jobFilterFormSchema,
  type JobFilterFormValues,
} from "@/lib/validations/job-browse-filters"
import type { JobBrowseFilters } from "@/lib/validations/public-jobs"

type FilterModeProps = {
  mode?: "filter"
  filters: JobBrowseFilters & { job?: string }
  onChange: (filters: JobBrowseFilters & { job?: string }) => void
  onNavigate?: never
}

type NavigateModeProps = {
  mode: "navigate"
  onNavigate: (values: JobFilterFormValues) => void
  filters?: never
  onChange?: never
}

type JobFiltersBarProps = {
  variant?: "default" | "hero"
} & (FilterModeProps | NavigateModeProps)

export function JobFiltersBar(props: JobFiltersBarProps) {
  const { variant = "default", mode = "filter" } = props
  const isNavigate = mode === "navigate"

  if (isNavigate && props.onNavigate) {
    return <LandingNavigateFilters variant={variant} onNavigate={props.onNavigate} />
  }

  return (
    <BrowseFiltersBar
      filters={props.filters!}
      onChange={props.onChange!}
      variant={variant}
    />
  )
}

function LandingNavigateFilters({
  variant,
  onNavigate,
}: {
  variant: "default" | "hero"
  onNavigate: (values: JobFilterFormValues) => void
}) {
  const { data } = useSkillsList({ page_size: 100 })
  const skills = data?.results ?? []
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { register, control, handleSubmit } = useForm<JobFilterFormValues>({
    resolver: zodResolver(jobFilterFormSchema),
    defaultValues: { q: "", location: "", skill_id: "" },
  })

  const onSubmit = handleSubmit((values) => {
    setIsSubmitting(true)
    onNavigate(values)
  })

  const formFields = (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="landing-job-search">{fa.jobs.searchLabel}</Label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            className="h-11 ps-9"
            id="landing-job-search"
            placeholder={fa.landing.searchJobPlaceholder}
            {...register("q")}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="landing-job-location">{fa.jobs.locationLabel}</Label>
        <Input
          className="h-11"
          id="landing-job-location"
          placeholder={fa.jobs.locationPlaceholder}
          {...register("location")}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="landing-job-skill">{fa.jobs.skillLabel}</Label>
        <Controller
          control={control}
          name="skill_id"
          render={({ field }) => (
            <select
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
              id="landing-job-skill"
              onChange={(event) => field.onChange(event.target.value)}
              value={field.value}
            >
              <option value="">{fa.jobs.skillAll}</option>
              {skills.map((skill) => (
                <option key={skill.id} value={skill.id}>
                  {skill.name_fa}
                </option>
              ))}
            </select>
          )}
        />
      </div>

      <Button
        className={cn("h-11", variant === "hero" ? "w-full lg:w-auto" : "w-full")}
        disabled={isSubmitting}
        size="lg"
        type="submit"
      >
        {fa.jobs.searchInJobs}
      </Button>
    </>
  )

  if (variant === "hero") {
    return (
      <form
        aria-label={fa.landing.searchQuestion}
        className="rounded-xl border border-border bg-card p-4 shadow-md sm:p-5"
        noValidate
        onSubmit={onSubmit}
        role="search"
      >
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end">
          {formFields}
        </div>
      </form>
    )
  }

  return (
    <form className="space-y-3" noValidate onSubmit={onSubmit} role="search">
      {formFields}
    </form>
  )
}

function BrowseFiltersBar({
  filters,
  onChange,
  variant,
}: {
  filters: JobBrowseFilters & { job?: string }
  onChange: (filters: JobBrowseFilters & { job?: string }) => void
  variant: "default" | "hero"
}) {
  const { data } = useSkillsList({ page_size: 100 })
  const skills = data?.results ?? []

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
  } = useForm<JobFilterFormValues>({
    resolver: zodResolver(jobFilterFormSchema),
    defaultValues: {
      q: filters.q ?? "",
      location: filters.location ?? "",
      skill_id: filters.skill_id ?? "",
    },
  })

  useEffect(() => {
    reset({
      q: filters.q ?? "",
      location: filters.location ?? "",
      skill_id: filters.skill_id ?? "",
    })
  }, [filters.location, filters.q, filters.skill_id, reset])

  const skillId = watch("skill_id")

  useEffect(() => {
    const normalizedSkillId = skillId || undefined
    if (normalizedSkillId === (filters.skill_id ?? undefined)) {
      return
    }

    onChange({
      ...filters,
      skill_id: normalizedSkillId,
      page: 1,
      job: undefined,
    })
  }, [filters, onChange, skillId])

  const hasActiveFilters = useMemo(
    () => Boolean(filters.q || filters.location || filters.skill_id),
    [filters.location, filters.q, filters.skill_id]
  )

  const applyFilters = handleSubmit((values) => {
    onChange({
      ...filters,
      q: values.q.trim() || undefined,
      location: values.location.trim() || undefined,
      skill_id: values.skill_id || undefined,
      page: 1,
      job: undefined,
    })
  })

  const clearFilters = () => {
    reset({ q: "", location: "", skill_id: "" })
    onChange({ page: 1 })
  }

  if (variant === "hero") {
    return (
      <section className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <form
          className="grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end"
          noValidate
          onSubmit={applyFilters}
        >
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
                placeholder={fa.landing.searchJobPlaceholder}
                {...register("q")}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="job-location">{fa.jobs.locationLabel}</Label>
            <Input
              className="h-11"
              id="job-location"
              placeholder={fa.jobs.locationPlaceholder}
              {...register("location")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="job-skill">{fa.jobs.skillLabel}</Label>
            <Controller
              control={control}
              name="skill_id"
              render={({ field }) => (
                <select
                  className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                  id="job-skill"
                  onChange={(event) => field.onChange(event.target.value)}
                  value={field.value}
                >
                  <option value="">{fa.jobs.skillAll}</option>
                  {skills.map((skill) => (
                    <option key={skill.id} value={skill.id}>
                      {skill.name_fa}
                    </option>
                  ))}
                </select>
              )}
            />
          </div>

          <Button className="h-11 w-full lg:w-auto" size="lg" type="submit">
            {fa.jobs.searchInJobs}
          </Button>
        </form>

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
      <form className="grid gap-4 md:grid-cols-3" noValidate onSubmit={applyFilters}>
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
              placeholder={fa.landing.searchJobPlaceholder}
              {...register("q")}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="job-location">{fa.jobs.locationLabel}</Label>
          <Input
            id="job-location"
            placeholder={fa.jobs.locationPlaceholder}
            {...register("location")}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="job-skill">{fa.jobs.skillLabel}</Label>
          <Controller
            control={control}
            name="skill_id"
            render={({ field }) => (
              <select
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                id="job-skill"
                onChange={(event) => field.onChange(event.target.value)}
                value={field.value}
              >
                <option value="">{fa.jobs.skillAll}</option>
                {skills.map((skill) => (
                  <option key={skill.id} value={skill.id}>
                    {skill.name_fa}
                  </option>
                ))}
              </select>
            )}
          />
        </div>

        <div className="flex flex-wrap gap-2 md:col-span-3">
          <Button type="submit">{fa.jobs.applyFilters}</Button>
          {hasActiveFilters ? (
            <Button type="button" variant="outline" onClick={clearFilters}>
              <X aria-hidden="true" className="size-4" />
              {fa.jobs.clearFilters}
            </Button>
          ) : null}
        </div>
      </form>
    </section>
  )
}
