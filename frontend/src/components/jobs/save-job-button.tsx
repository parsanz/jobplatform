"use client"

import type { MouseEvent } from "react"
import { Bookmark, Heart } from "lucide-react"

import { Button } from "@/components/ui/button"
import { fa } from "@/lib/i18n/fa"
import { showToast } from "@/stores/toast-store"
import { useSavedJobsStore } from "@/stores/saved-jobs-store"
import type { PublicJobCard } from "@/lib/validations/public-jobs"
import { cn } from "@/lib/utils"

type SaveJobButtonProps = {
  job: PublicJobCard
  variant?: "default" | "icon"
  icon?: "bookmark" | "heart"
  className?: string
}

export function SaveJobButton({
  job,
  variant = "default",
  icon = "bookmark",
  className,
}: SaveJobButtonProps) {
  const isSaved = useSavedJobsStore((state) => state.isSaved(job.id))
  const toggleSaved = useSavedJobsStore((state) => state.toggleSaved)

  const handleClick = (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    toggleSaved(job)
    showToast(isSaved ? fa.jobs.unsaveJobSuccess : fa.jobs.saveJobSuccess)
  }

  const Icon = icon === "heart" ? Heart : Bookmark

  if (variant === "icon") {
    return (
      <Button
        aria-label={isSaved ? fa.jobs.unsaveJob : fa.jobs.saveJob}
        className={cn(
          "shrink-0",
          icon === "heart" && isSaved && "border-rose-200 text-rose-600 hover:text-rose-700",
          className
        )}
        onClick={handleClick}
        size="icon"
        type="button"
        variant={isSaved ? "secondary" : "outline"}
      >
        <Icon
          aria-hidden="true"
          className={cn("size-4", isSaved && "fill-current", icon === "heart" && isSaved && "text-rose-600")}
        />
      </Button>
    )
  }

  return (
    <Button
      className={className}
      onClick={handleClick}
      type="button"
      variant={isSaved ? "secondary" : "outline"}
    >
      <Icon aria-hidden="true" className={cn("size-4", isSaved && "fill-current")} />
      {isSaved ? fa.jobs.unsaveJob : fa.jobs.saveJob}
    </Button>
  )
}
