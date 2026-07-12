"use client"

import { useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { ResumeUploadZone } from "@/components/seeker/resume-upload-zone"
import { ProfileCompletenessCard } from "@/components/dashboard/profile-completeness-card"
import { SkillPicker } from "@/components/shared/skill-picker"
import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { isApiErrorResponse, mapApiErrorsToForm } from "@/lib/api/client"
import { useMeProfileQuery, useUpdateMeProfileMutation } from "@/lib/api/hooks/me/profile"
import { useUpdateMeProfileSkillsMutation } from "@/lib/api/hooks/me/profile-skills"
import { fa, translateApiErrorMessage } from "@/lib/i18n/fa"
import {
  seekerProfileSchema,
  seekerProfileSkillsSchema,
  type SeekerProfileSkillsValues,
  type SeekerProfileValues,
} from "@/lib/validations/seeker-profile"

import type { AxiosError } from "axios"

export function SeekerProfileForm() {
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [skillsSubmitError, setSkillsSubmitError] = useState<string | null>(null)
  const [isProfileSaved, setIsProfileSaved] = useState(false)
  const [areSkillsSaved, setAreSkillsSaved] = useState(false)

  const { data: profile, isLoading, isError, refetch } = useMeProfileQuery()
  const updateProfileMutation = useUpdateMeProfileMutation()
  const updateSkillsMutation = useUpdateMeProfileSkillsMutation()

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<SeekerProfileValues>({
    resolver: zodResolver(seekerProfileSchema),
    defaultValues: {
      full_name: "",
      headline: "",
      location: "",
      bio: "",
    },
  })

  const {
    control: skillsControl,
    handleSubmit: handleSkillsSubmit,
    reset: resetSkills,
    setError: setSkillsFormError,
    formState: { errors: skillsErrors, isSubmitting: isSkillsSubmitting },
  } = useForm<SeekerProfileSkillsValues>({
    resolver: zodResolver(seekerProfileSkillsSchema),
    defaultValues: {
      skill_ids: [],
    },
  })

  useEffect(() => {
    if (!profile) {
      return
    }
    resetSkills({
      skill_ids: profile.skills.map((skill) => skill.id),
    })
    reset({
      full_name: profile.full_name,
      headline: profile.headline,
      location: profile.location,
      bio: profile.bio,
    })
  }, [profile, reset, resetSkills])

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)
    setIsProfileSaved(false)

    try {
      const data = await updateProfileMutation.mutateAsync(values)
      reset(data)
      setIsProfileSaved(true)
    } catch (error) {
      const axiosError = error as AxiosError
      const data = axiosError.response?.data

      if (isApiErrorResponse(data)) {
        const fieldErrors = mapApiErrorsToForm(data.errors)
        for (const [field, message] of Object.entries(fieldErrors)) {
          if (field in values) {
            setError(field as keyof SeekerProfileValues, {
              message: translateApiErrorMessage(message),
            })
          }
        }
        return
      }

      setSubmitError(fa.seekerProfile.saveFailed)
    }
  })

  const onSkillsSubmit = handleSkillsSubmit(async (values) => {
    setSkillsSubmitError(null)
    setAreSkillsSaved(false)

    try {
      const data = await updateSkillsMutation.mutateAsync({ skill_ids: values.skill_ids })
      resetSkills({
        skill_ids: data.skills.map((skill) => skill.id),
      })
      setAreSkillsSaved(true)
    } catch (error) {
      const axiosError = error as AxiosError
      const data = axiosError.response?.data
      if (isApiErrorResponse(data)) {
        const skillError = data.errors.find((item) => item.field === "skill_ids")
        setSkillsFormError("skill_ids", {
          message: translateApiErrorMessage(
            skillError?.message ?? fa.seekerProfile.skillsSaveFailed
          ),
        })
        return
      }

      setSkillsSubmitError(fa.seekerProfile.skillsSaveFailed)
    }
  })

  if (isLoading) {
    return (
      <section className="surface-card p-8 text-center text-sm text-muted-foreground">
        {fa.seekerProfile.loading}
      </section>
    )
  }

  if (isError || !profile) {
    return (
      <ErrorState
        description={fa.seekerProfile.loadFailed}
        onRetry={() => void refetch()}
        title={fa.states.errorTitle}
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <ProfileCompletenessCard profile={profile} />

      <Card className="overflow-hidden border-t-4 border-t-primary">
        <CardHeader>
          <CardTitle>{fa.seekerProfile.formTitle}</CardTitle>
          <CardDescription>{fa.seekerProfile.formDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" noValidate onSubmit={onSubmit}>
            <div className="space-y-2">
              <Label htmlFor="full_name">{fa.auth.fullName}</Label>
              <Input id="full_name" {...register("full_name")} />
              {errors.full_name ? (
                <p className="text-sm text-destructive">{errors.full_name.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="headline">{fa.seekerProfile.headline}</Label>
              <Input
                id="headline"
                placeholder={fa.seekerProfile.headlinePlaceholder}
                {...register("headline")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">{fa.seekerProfile.location}</Label>
              <Input
                id="location"
                placeholder={fa.seekerProfile.locationPlaceholder}
                {...register("location")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">{fa.seekerProfile.bio}</Label>
              <textarea
                className="min-h-28 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                id="bio"
                placeholder={fa.seekerProfile.bioPlaceholder}
                {...register("bio")}
              />
            </div>

            {submitError ? <p className="text-sm text-destructive">{submitError}</p> : null}
            {isProfileSaved ? (
              <p className="text-sm text-success" role="status">
                {fa.seekerProfile.saveSuccess}
              </p>
            ) : null}

            <Button
              disabled={updateProfileMutation.isPending || !isDirty || isSubmitting}
              type="submit"
            >
              {updateProfileMutation.isPending ? fa.seekerProfile.saving : fa.seekerProfile.save}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-t-4 border-t-primary">
        <CardHeader>
          <CardTitle>{fa.seekerProfile.skillsTitle}</CardTitle>
          <CardDescription>{fa.seekerProfile.skillsDescription}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <form className="flex flex-col gap-4" noValidate onSubmit={onSkillsSubmit}>
            <Controller
              control={skillsControl}
              name="skill_ids"
              render={({ field }) => (
                <SkillPicker onChange={field.onChange} value={field.value} />
              )}
            />
            {skillsErrors.skill_ids ? (
              <p className="text-sm text-destructive">{skillsErrors.skill_ids.message}</p>
            ) : null}
            {skillsSubmitError ? (
              <p className="text-sm text-destructive">{skillsSubmitError}</p>
            ) : null}
            {areSkillsSaved ? (
              <p className="text-sm text-success" role="status">
                {fa.seekerProfile.skillsSaveSuccess}
              </p>
            ) : null}
            <Button disabled={updateSkillsMutation.isPending || isSkillsSubmitting} type="submit">
              {updateSkillsMutation.isPending || isSkillsSubmitting
                ? fa.seekerProfile.skillsSaving
                : fa.seekerProfile.skillsSave}
            </Button>
          </form>
        </CardContent>
      </Card>

      <ResumeUploadZone resume={profile.resume} />
    </div>
  )
}
