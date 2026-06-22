"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { isApiErrorResponse, mapApiErrorsToForm } from "@/lib/api/client"
import { useMeCompanyQuery, useUpdateMeCompanyMutation } from "@/lib/api/hooks/me/company"
import { fa, translateApiErrorMessage } from "@/lib/i18n/fa"
import { companyProfileSchema, type CompanyProfileValues } from "@/lib/validations/company-profile"

import type { AxiosError } from "axios"

export function CompanyProfileForm() {
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSaved, setIsSaved] = useState(false)
  const { data: company, isLoading, isError, refetch } = useMeCompanyQuery()
  const updateCompanyMutation = useUpdateMeCompanyMutation()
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
    if (!company) {
      return
    }
    reset({
      name: company.name,
      description: company.description,
      website: company.website,
      location: company.location,
    })
  }, [company, reset])

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)
    setIsSaved(false)

    try {
      const data = await updateCompanyMutation.mutateAsync(values)
      reset(data)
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

  if (isError) {
    return (
      <ErrorState
        description={fa.employerCompany.loadFailed}
        onRetry={() => void refetch()}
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

          <Button
            className="w-full"
            disabled={isSubmitting || updateCompanyMutation.isPending || !isDirty}
            size="lg"
            type="submit"
          >
            {isSubmitting || updateCompanyMutation.isPending
              ? fa.employerCompany.saving
              : fa.employerCompany.save}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
