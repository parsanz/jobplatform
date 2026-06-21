"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { ErrorState } from "@/components/shared/error-state"
import { SkillPicker } from "@/components/shared/skill-picker"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { apiClient, isApiErrorResponse, mapApiErrorsToForm } from "@/lib/api/client"
import { fa, translateApiErrorMessage } from "@/lib/i18n/fa"
import {
  employmentTypes,
  jobCreateSchema,
  type JobCreateResponse,
  type JobCreateValues,
  type JobResponse,
} from "@/lib/validations/job-create"

import type { AxiosError } from "axios"

type JobEditorFormProps = {
  jobId?: string
}

export function JobEditorForm({ jobId }: JobEditorFormProps) {
  const router = useRouter()
  const isEditMode = Boolean(jobId)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(isEditMode)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSaved, setIsSaved] = useState(false)
  const [jobStatus, setJobStatus] = useState<"open" | "closed">("open")
  const [closeDialogOpen, setCloseDialogOpen] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<JobCreateValues>({
    resolver: zodResolver(jobCreateSchema),
    defaultValues: {
      title: "",
      description_md: "",
      location: "",
      employment_type: "",
      skill_ids: [],
    },
  })

  useEffect(() => {
    if (!jobId) {
      return
    }

    let isMounted = true

    async function loadJob() {
      setLoadError(null)
      setIsLoading(true)

      try {
        const response = await apiClient.get<JobResponse>(`/me/jobs/${jobId}/`)
        if (!isMounted) {
          return
        }
        setJobStatus(response.data.status)
        reset({
          title: response.data.title,
          description_md: response.data.description_md,
          location: response.data.location,
          employment_type: response.data.employment_type ?? "",
          skill_ids: response.data.skills.map((skill) => skill.id),
        })
      } catch {
        if (isMounted) {
          setLoadError(fa.jobEditor.loadFailed)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadJob()

    return () => {
      isMounted = false
    }
  }, [jobId, reset])

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)
    setIsSaved(false)

    try {
      if (isEditMode && jobId) {
        const response = await apiClient.patch<JobCreateResponse>(`/me/jobs/${jobId}/`, {
          ...values,
          employment_type: values.employment_type || undefined,
        })
        reset({
          title: response.data.title,
          description_md: response.data.description_md,
          location: response.data.location,
          employment_type: response.data.employment_type ?? "",
          skill_ids: response.data.skills.map((skill) => skill.id),
        })
        setJobStatus(response.data.status)
        setIsSaved(true)
        return
      }

      await apiClient.post<JobCreateResponse>("/me/jobs/", {
        ...values,
        employment_type: values.employment_type || undefined,
      })
      router.push("/employer/jobs")
    } catch (error) {
      const axiosError = error as AxiosError
      const data = axiosError.response?.data

      if (isApiErrorResponse(data)) {
        const fieldErrors = mapApiErrorsToForm(data.errors)
        for (const [field, message] of Object.entries(fieldErrors)) {
          if (field in values || field === "skill_ids") {
            setError(field as keyof JobCreateValues, {
              message: translateApiErrorMessage(message),
            })
          }
        }
        return
      }

      setSubmitError(isEditMode ? fa.jobEditor.saveFailed : fa.jobEditor.createFailed)
    }
  })

  const handleCloseJob = async () => {
    if (!jobId) {
      return
    }

    setIsClosing(true)
    setSubmitError(null)

    try {
      const response = await apiClient.patch<JobResponse>(`/me/jobs/${jobId}/`, {
        status: "closed",
      })
      setJobStatus(response.data.status)
      setCloseDialogOpen(false)
      setIsSaved(false)
    } catch {
      setSubmitError(fa.jobEditor.closeFailed)
      setCloseDialogOpen(false)
    } finally {
      setIsClosing(false)
    }
  }

  if (isLoading) {
    return (
      <Card className="overflow-hidden border-t-4 border-t-primary">
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          {fa.jobEditor.loading}
        </CardContent>
      </Card>
    )
  }

  if (loadError) {
    return (
      <ErrorState
        description={loadError}
        onRetry={() => window.location.reload()}
        title={fa.states.errorTitle}
      />
    )
  }

  return (
    <>
      <Card className="overflow-hidden border-t-4 border-t-primary">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle>
                {isEditMode ? fa.jobEditor.editFormTitle : fa.jobEditor.formTitle}
              </CardTitle>
              <CardDescription>
                {isEditMode ? fa.jobEditor.editFormDescription : fa.jobEditor.formDescription}
              </CardDescription>
            </div>
            {isEditMode && jobStatus === "closed" ? (
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                {fa.jobEditor.statusClosed}
              </span>
            ) : null}
          </div>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" noValidate onSubmit={onSubmit}>
            <div className="flex flex-col gap-2">
              <Label htmlFor="title">{fa.jobEditor.jobTitle}</Label>
              <Input id="title" {...register("title")} />
              {errors.title ? (
                <p className="text-sm text-destructive">{errors.title.message}</p>
              ) : null}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="description_md">{fa.jobEditor.jobDescription}</Label>
              <textarea
                className="min-h-36 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                id="description_md"
                {...register("description_md")}
              />
              {errors.description_md ? (
                <p className="text-sm text-destructive">{errors.description_md.message}</p>
              ) : null}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="location">{fa.jobEditor.location}</Label>
                <Input id="location" {...register("location")} />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="employment_type">{fa.jobEditor.employmentType}</Label>
                <select
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  id="employment_type"
                  {...register("employment_type")}
                >
                  <option value="">{fa.jobEditor.employmentTypeUnset}</option>
                  {employmentTypes.map((type) => (
                    <option key={type} value={type}>
                      {fa.jobEditor.employmentTypes[type]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Controller
              control={control}
              name="skill_ids"
              render={({ field }) => (
                <SkillPicker
                  error={errors.skill_ids?.message}
                  onChange={field.onChange}
                  value={field.value}
                />
              )}
            />

            {isSaved ? (
              <p className="text-sm text-success">{fa.jobEditor.saveSuccess}</p>
            ) : null}
            {submitError ? <p className="text-sm text-destructive">{submitError}</p> : null}

            <div className="flex flex-col gap-3 sm:flex-row">
              {isEditMode && jobStatus === "open" ? (
                <Button
                  className="sm:flex-1"
                  disabled={isSubmitting || isClosing}
                  type="button"
                  variant="destructive"
                  onClick={() => setCloseDialogOpen(true)}
                >
                  {fa.jobEditor.closeJob}
                </Button>
              ) : null}
              <Button
                className="sm:flex-1"
                disabled={isSubmitting || isClosing || (isEditMode && !isDirty)}
                size="lg"
                type="submit"
              >
                {isSubmitting
                  ? isEditMode
                    ? fa.jobEditor.saving
                    : fa.jobEditor.publishing
                  : isEditMode
                    ? fa.jobEditor.save
                    : fa.jobEditor.publish}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <ConfirmDialog
        cancelLabel={fa.jobEditor.closeCancel}
        confirmLabel={isClosing ? fa.jobEditor.closing : fa.jobEditor.closeConfirm}
        description={fa.jobEditor.closeDescription}
        destructive
        isConfirming={isClosing}
        open={closeDialogOpen}
        title={fa.jobEditor.closeTitle}
        onConfirm={handleCloseJob}
        onOpenChange={setCloseDialogOpen}
      />
    </>
  )
}
