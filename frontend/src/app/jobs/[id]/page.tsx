"use client"

import { useRouter } from "next/navigation"
import { use, useEffect } from "react"

import { fa } from "@/lib/i18n/fa"

type JobDetailPageProps = {
  params: Promise<{ id: string }>
}

export default function JobDetailPage({ params }: JobDetailPageProps) {
  const router = useRouter()
  const { id: jobId } = use(params)

  useEffect(() => {
    router.replace(`/jobs?job=${jobId}`)
  }, [jobId, router])

  return (
    <section className="surface-card p-8 text-center text-sm text-muted-foreground">
      {fa.jobs.loading}
    </section>
  )
}
