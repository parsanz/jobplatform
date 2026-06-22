"use client"

import { FileText, Upload } from "lucide-react"
import { useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { isApiErrorResponse } from "@/lib/api/client"
import {
  useDownloadMeResumeMutation,
  useUploadMeResumeMutation,
} from "@/lib/api/hooks/me/resume"
import { fa, translateApiErrorMessage } from "@/lib/i18n/fa"
import type { ResumeSummary } from "@/lib/validations/seeker-profile"

import type { AxiosError } from "axios"

const MAX_SIZE_BYTES = 5_242_880

type ResumeUploadZoneProps = {
  resume: ResumeSummary | null
}

export function ResumeUploadZone({ resume }: ResumeUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const uploadMutation = useUploadMeResumeMutation()
  const downloadMutation = useDownloadMeResumeMutation()
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) {
      return
    }

    setError(null)
    setSuccessMessage(null)

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError(fa.seekerProfile.resumeInvalidType)
      return
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError(fa.seekerProfile.resumeTooLarge)
      return
    }

    const formData = new FormData()
    formData.append("file", file)

    try {
      await uploadMutation.mutateAsync(formData)
      setSuccessMessage(fa.seekerProfile.resumeUploadSuccess)
    } catch (uploadError) {
      const axiosError = uploadError as AxiosError
      const data = axiosError.response?.data
      if (isApiErrorResponse(data)) {
        const fileError = data.errors.find((item) => item.field === "file")
        setError(translateApiErrorMessage(fileError?.message ?? fa.seekerProfile.resumeUploadFailed))
      } else {
        setError(fa.seekerProfile.resumeUploadFailed)
      }
    }
  }

  const handleDownload = async () => {
    setError(null)
    try {
      const blob = await downloadMutation.mutateAsync()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = resume?.original_filename ?? "resume.pdf"
      link.click()
      window.URL.revokeObjectURL(url)
    } catch {
      setError(fa.seekerProfile.resumeDownloadFailed)
    }
  }

  return (
    <Card className="overflow-hidden border-t-4 border-t-accent">
      <CardHeader>
        <CardTitle>{fa.seekerProfile.resumeTitle}</CardTitle>
        <CardDescription>{fa.seekerProfile.resumeDescription}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-primary/25 bg-highlight/30 px-6 py-10 text-center">
          <span className="mb-3 flex size-14 items-center justify-center rounded-full bg-highlight">
            <FileText aria-hidden="true" className="size-7 text-primary" />
          </span>
          <p className="text-sm text-muted-foreground">{fa.seekerProfile.resumeHint}</p>
          <input
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={(event) => void handleFileChange(event)}
            ref={inputRef}
            type="file"
          />
          <Button
            className="mt-4"
            disabled={uploadMutation.isPending}
            onClick={() => inputRef.current?.click()}
            type="button"
          >
            <Upload aria-hidden="true" className="size-4" />
            {uploadMutation.isPending
              ? fa.seekerProfile.resumeUploading
              : fa.seekerProfile.resumeChooseFile}
          </Button>
        </div>

        {resume ? (
          <div className="rounded-xl border border-primary/15 bg-card px-4 py-3 text-sm">
            <p className="font-medium text-primary">{resume.original_filename}</p>
            <p className="mt-1 text-muted-foreground">
              {fa.seekerProfile.resumeUploadedAt}{" "}
              {new Intl.DateTimeFormat("fa-IR", {
                year: "numeric",
                month: "long",
                day: "numeric",
              }).format(new Date(resume.uploaded_at))}
            </p>
            <Button
              className="mt-3"
              disabled={downloadMutation.isPending}
              onClick={() => void handleDownload()}
              type="button"
              variant="outline"
            >
              {fa.seekerProfile.resumeDownload}
            </Button>
          </div>
        ) : null}

        {successMessage ? (
          <p className="text-sm text-success" role="status">
            {successMessage}
          </p>
        ) : null}
        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </CardContent>
    </Card>
  )
}
