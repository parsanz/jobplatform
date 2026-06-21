"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { apiClient, isApiErrorResponse, mapApiErrorsToForm } from "@/lib/api/client"
import { fa, translateApiErrorMessage } from "@/lib/i18n/fa"
import {
  companyProfileSchema,
  type CompanyProfile,
  type CompanyProfileValues,
} from "@/lib/validations/company-profile"

import type { AxiosError } from "axios"

export function CompanyProfileForm() {
  const [loadError, setLoadError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaved, setIsSaved] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<CompanyProfileValues>({
    resolver: zodResolver(companyProfileSchema),
    defaultValues: {
      name: "",
      description: "",
      website: "",
      location: "",
    },
  })

  useEffect(() => {
    let isMounted = true

    async function loadCompany() {
      setLoadError(null)
      setIsLoading(true)

      try {
        const response = await apiClient.get<CompanyProfile>("/me/company/")
        if (!isMounted) {
          return
        }
        reset({
          name: response.data.name,
          description: response.data.description,
          website: response.data.website,
          location: response.data.location,
        })
      } catch {
        if (isMounted) {
          setLoadError(fa.employerCompany.loadFailed)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadCompany()

    return () => {
      isMounted = false
    }
  }, [reset])

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)
    setIsSaved(false)

    try {
      const response = await apiClient.patch<CompanyProfile>("/me/company/", values)
      reset(response.data)
      setIsSaved(true)
    } catch (error) {
      const axiosError = error as AxiosError
      const data = axiosError.response?.data

      if (isApiErrorResponse(data)) {
        const fieldErrors = mapApiErrorsToForm(data.errors)
        for (const [field, message] of Object.entries(fieldErrors)) {
          if (field in values) {
            setError(field as keyof CompanyProfileValues, {
              message: translateApiErrorMessage(message),
            })
          }
        }
        return
      }

      setSubmitError(fa.employerCompany.saveFailed)
    }
  })

  if (isLoading) {
    return (
      <Card className="overflow-hidden border-t-4 border-t-accent">
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          {fa.employerCompany.loading}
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
    <Card className="overflow-hidden border-t-4 border-t-accent">
      <CardHeader>
        <CardTitle>{fa.employerCompany.formTitle}</CardTitle>
        <CardDescription>{fa.employerCompany.formDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col gap-4" noValidate onSubmit={onSubmit}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">{fa.employerCompany.name}</Label>
            <Input id="name" {...register("name")} />
            {errors.name ? (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="description">{fa.employerCompany.about}</Label>
            <textarea
              className="min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              id="description"
              {...register("description")}
            />
            {errors.description ? (
              <p className="text-sm text-destructive">{errors.description.message}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="website">{fa.employerCompany.website}</Label>
            <Input
              className="text-start"
              dir="ltr"
              id="website"
              placeholder="https://"
              type="url"
              {...register("website")}
            />
            {errors.website ? (
              <p className="text-sm text-destructive">{errors.website.message}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="location">{fa.employerCompany.location}</Label>
            <Input id="location" {...register("location")} />
            {errors.location ? (
              <p className="text-sm text-destructive">{errors.location.message}</p>
            ) : null}
          </div>

          {isSaved ? (
            <p className="text-sm text-success">{fa.employerCompany.saveSuccess}</p>
          ) : null}
          {submitError ? <p className="text-sm text-destructive">{submitError}</p> : null}

          <Button className="w-full" disabled={isSubmitting || !isDirty} size="lg" type="submit">
            {isSubmitting ? fa.employerCompany.saving : fa.employerCompany.save}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
