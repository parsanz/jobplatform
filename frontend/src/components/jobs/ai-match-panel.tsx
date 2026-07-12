"use client"

import Link from "next/link"
import { useState } from "react"
import { Loader2, Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useAiJobMatchMutation } from "@/lib/api/hooks/jobs/ai-match"
import { isApiErrorResponse } from "@/lib/api/client"
import { fa, translateApiErrorMessage } from "@/lib/i18n/fa"
import { showToast } from "@/stores/toast-store"
import { useAuthHydrated, useAuthStore } from "@/stores/auth-store"

import type { AxiosError } from "axios"

type AiMatchPanelProps = {
  jobId: string
}

export function AiMatchPanel({ jobId }: AiMatchPanelProps) {
  const hasHydrated = useAuthHydrated()
  const user = useAuthStore((state) => state.user)
  const sessionUser = hasHydrated ? user : null
  const isSeeker = sessionUser?.role === "job_seeker"
  const mutation = useAiJobMatchMutation(jobId)
  const [result, setResult] = useState<{
    summary: string
    bullets: string[]
    matched_skills: string[]
  } | null>(null)

  if (!hasHydrated) {
    return null
  }

  if (!sessionUser) {
    const loginHref = `/login?next=${encodeURIComponent(`/jobs?job=${jobId}`)}`
    return (
      <section className="rounded-xl border border-primary/20 bg-highlight/40 p-4">
        <div className="flex items-start gap-3">
          <Sparkles aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-primary">{fa.jobs.aiMatchTitle}</h2>
            <p className="text-sm text-muted-foreground">{fa.jobs.aiMatchGuestHint}</p>
            <Button asChild size="sm" variant="outline">
              <Link href={loginHref}>{fa.jobs.aiMatchSignIn}</Link>
            </Button>
          </div>
        </div>
      </section>
    )
  }

  if (!isSeeker) {
    return null
  }

  const handleExplain = async () => {
    try {
      const data = await mutation.mutateAsync()
      setResult({
        summary: data.summary,
        bullets: data.bullets,
        matched_skills: data.matched_skills ?? [],
      })
    } catch (error) {
      const axiosError = error as AxiosError
      const data = axiosError.response?.data
      if (isApiErrorResponse(data)) {
        showToast(
          translateApiErrorMessage(data.errors[0]?.message ?? fa.jobs.aiMatchFailed),
          "destructive"
        )
      } else {
        showToast(fa.jobs.aiMatchFailed, "destructive")
      }
    }
  }

  return (
    <section className="rounded-xl border border-primary/20 bg-highlight/40 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <Sparkles aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
          <div>
            <h2 className="text-sm font-semibold text-primary">{fa.jobs.aiMatchTitle}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{fa.jobs.aiMatchHint}</p>
          </div>
        </div>
        <Button
          className="shrink-0"
          disabled={mutation.isPending}
          onClick={() => void handleExplain()}
          size="sm"
          type="button"
          variant="outline"
        >
          {mutation.isPending ? (
            <>
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              {fa.jobs.aiMatchLoading}
            </>
          ) : (
            <>
              <Sparkles aria-hidden="true" className="size-4" />
              {fa.jobs.aiMatchCta}
            </>
          )}
        </Button>
      </div>

      {result ? (
        <div className="mt-4 space-y-3 border-t border-border/70 pt-4">
          <p className="text-sm leading-7 text-foreground">{result.summary}</p>
          <ul className="list-disc space-y-2 pe-5 text-sm leading-7 text-muted-foreground">
            {result.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
          {result.matched_skills.length > 0 ? (
            <p className="text-xs text-muted-foreground">
              {fa.jobs.aiMatchSkills}: {result.matched_skills.join(" · ")}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
