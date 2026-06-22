"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { ResumeUploadZone } from "@/components/seeker/resume-upload-zone"
import { SkillPicker } from "@/components/shared/skill-picker"
import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { apiClient, isApiErrorResponse, mapApiErrorsToForm } from "@/lib/api/client"
import { fa, translateApiErrorMessage } from "@/lib/i18n/fa"
import {
  seekerProfileSchema,
  type SeekerProfile,
  type SeekerProfileValues,
} from "@/lib/validations/seeker-profile"

import type { AxiosError } from "axios"

export function SeekerProfileForm() {
  const [profile, setProfile] = useState<SeekerProfile | null>(null)
  const [skillIds, setSkillIds] = useState<string[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [skillsError, setSkillsError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [isSavingSkills, setIsSavingSkills] = useState(false)
  const [isProfileSaved, setIsProfileSaved] = useState(false)
  const [areSkillsSaved, setAreSkillsSaved] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<SeekerProfileValues>({
    resolver: zodResolver(seekerProfileSchema),
    defaultValues: {
      full_name: "",
      headline: "",
      location: "",
      bio: "",
    },
  })

  useEffect(() => {
    let isMounted = true

    async function loadProfile() {
      setLoadError(null)
      setIsLoading(true)

      try {
        const response = await apiClient.get<SeekerProfile>("/me/profile/")
        if (!isMounted) {
          return
        }
        setProfile(response.data)
        setSkillIds(response.data.skills.map((skill) => skill.id))
        reset({
          full_name: response.data.full_name,
          headline: response.data.headline,
          location: response.data.location,
          bio: response.data.bio,
        })
      } catch {
        if (isMounted) {
          setLoadError(fa.seekerProfile.loadFailed)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadProfile()

    return () => {
      isMounted = false
    }
  }, [reset])

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)
    setIsProfileSaved(false)
    setIsSavingProfile(true)

    try {
      const response = await apiClient.patch<SeekerProfile>("/me/profile/", values)
      setProfile(response.data)
      reset(response.data)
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
    } finally {
      setIsSavingProfile(false)
    }
  })

  const saveSkills = async () => {
    setSkillsError(null)
    setAreSkillsSaved(false)
    setIsSavingSkills(true)

    try {
      const response = await apiClient.put<SeekerProfile>("/me/profile/skills/", {
        skill_ids: skillIds,
      })
      setProfile(response.data)
      setSkillIds(response.data.skills.map((skill) => skill.id))
      setAreSkillsSaved(true)
    } catch (error) {
      const axiosError = error as AxiosError
      const data = axiosError.response?.data
      if (isApiErrorResponse(data)) {
        const skillError = data.errors.find((item) => item.field === "skill_ids")
        setSkillsError(translateApiErrorMessage(skillError?.message ?? fa.seekerProfile.skillsSaveFailed))
      } else {
        setSkillsError(fa.seekerProfile.skillsSaveFailed)
      }
    } finally {
      setIsSavingSkills(false)
    }
  }

  if (isLoading) {
    return (
      <section className="surface-card p-8 text-center text-sm text-muted-foreground">
        {fa.seekerProfile.loading}
      </section>
    )
  }

  if (loadError || !profile) {
    return (
      <ErrorState
        description={loadError ?? fa.seekerProfile.loadFailed}
        onRetry={() => window.location.reload()}
        title={fa.states.errorTitle}
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="overflow-hidden border-t-4 border-t-primary">
        <CardHeader>
          <CardTitle>{fa.seekerProfile.formTitle}</CardTitle>
          <CardDescription>{fa.seekerProfile.formDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={onSubmit}>
            <div className="space-y-2">
              <Label htmlFor="full_name">{fa.auth.fullName}</Label>
              <Input id="full_name" {...register("full_name")} />
              {errors.full_name ? (
                <p className="text-sm text-destructive">{errors.full_name.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="headline">{fa.seekerProfile.headline}</Label>
              <Input id="headline" placeholder={fa.seekerProfile.headlinePlaceholder} {...register("headline")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">{fa.seekerProfile.location}</Label>
              <Input id="location" placeholder={fa.seekerProfile.locationPlaceholder} {...register("location")} />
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

            <Button disabled={isSavingProfile || !isDirty} type="submit">
              {isSavingProfile ? fa.seekerProfile.saving : fa.seekerProfile.save}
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
          <SkillPicker onChange={setSkillIds} value={skillIds} />
          {skillsError ? <p className="text-sm text-destructive">{skillsError}</p> : null}
          {areSkillsSaved ? (
            <p className="text-sm text-success" role="status">
              {fa.seekerProfile.skillsSaveSuccess}
            </p>
          ) : null}
          <Button disabled={isSavingSkills} onClick={() => void saveSkills()} type="button">
            {isSavingSkills ? fa.seekerProfile.skillsSaving : fa.seekerProfile.skillsSave}
          </Button>
        </CardContent>
      </Card>

      <ResumeUploadZone
        onUploaded={(nextProfile) => {
          setProfile(nextProfile)
        }}
        resume={profile.resume}
      />
    </div>
  )
}
