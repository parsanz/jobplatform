"use client"

import { useEffect, useId } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Check, CircleAlert } from "lucide-react"

import { Sheet, SheetConfirmButton } from "@/components/ios/sheet"
import { isApiErrorResponse, mapApiErrorsToForm } from "@/lib/api/client"
import { translateApiErrorMessage } from "@/lib/i18n/fa"
import { cn } from "@/lib/utils"
import {
  seekerProfileSchema,
  type SeekerProfile,
  type SeekerProfileValues,
} from "@/lib/validations/seeker-profile"
import { showToast } from "@/stores/toast-store"

import type { AxiosError } from "axios"

export type EditProfileField = keyof SeekerProfileValues

type EditProfileSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  profile: SeekerProfile
  focusField?: EditProfileField
  onSave: (values: SeekerProfileValues) => Promise<SeekerProfile>
}

const fields: {
  name: EditProfileField
  label: string
  placeholder: string
  multiline?: boolean
}[] = [
  { name: "full_name", label: "نام و نام خانوادگی", placeholder: "مثلاً سپهر سعیدی" },
  { name: "headline", label: "عنوان شغلی", placeholder: "مثلاً کارشناس فروش حضوری، ۳ سال سابقه" },
  { name: "location", label: "شهر", placeholder: "مثلاً تهران" },
  { name: "bio", label: "درباره‌ی من", placeholder: "از تجربه‌ها، دستاوردها و هدف شغلیت بنویس", multiline: true },
]

export function EditProfileSheet({ open, onOpenChange, profile, focusField, onSave }: EditProfileSheetProps) {
  const formId = useId()
  const {
    register,
    handleSubmit,
    reset,
    setError,
    setFocus,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<SeekerProfileValues>({
    resolver: zodResolver(seekerProfileSchema),
    values: {
      full_name: profile.full_name,
      headline: profile.headline,
      location: profile.location,
      bio: profile.bio,
    },
  })

  useEffect(() => {
    if (!open) {
      reset()
      return
    }
    if (focusField) {
      const timer = window.setTimeout(() => setFocus(focusField), 420)
      return () => window.clearTimeout(timer)
    }
  }, [open, focusField, reset, setFocus])

  const submit = handleSubmit(async (values) => {
    try {
      await onSave(values)
      showToast("پروفایلت به‌روز شد", "success")
      onOpenChange(false)
    } catch (error) {
      const data = (error as AxiosError).response?.data
      if (isApiErrorResponse(data)) {
        const mapped = mapApiErrorsToForm(data.errors)
        const known = fields.map((field) => field.name).filter((name) => mapped[name])
        known.forEach((name) => setError(name, { message: translateApiErrorMessage(mapped[name]) }))
        if (known.length === 0) {
          showToast(translateApiErrorMessage(data.errors[0]?.message ?? "ذخیره نشد"), "destructive")
        }
      } else {
        showToast("ذخیره نشد؛ اتصال رو بررسی کن و دوباره امتحان کن", "destructive")
      }
    }
  })

  return (
    <Sheet
      onOpenChange={onOpenChange}
      open={open}
      title="ویرایش پروفایل"
      trailing={
        <SheetConfirmButton
          disabled={!isDirty}
          label="ذخیره"
          loading={isSubmitting}
          onClick={() => void submit()}
        >
          <Check className="size-5" strokeWidth={2.8} />
        </SheetConfirmButton>
      }
    >
      <form className="flex flex-col gap-2" id={formId} noValidate onSubmit={(event) => void submit(event)}>
        <p className="px-1 text-[12px] font-normal text-label-tertiary">اطلاعات اصلی</p>
        <div className="overflow-hidden rounded-2xl bg-grouped-soft">
          {fields.map((field, index) => {
            const error = errors[field.name]?.message
            const inputId = `${formId}-${field.name}`
            return (
              <div className={cn("px-3.5 py-2.5", index > 0 && "border-t border-separator")} key={field.name}>
                <label
                  className={cn(
                    "block text-[11px] font-medium transition-colors",
                    error ? "text-ios-red-deep" : "text-label-quaternary"
                  )}
                  htmlFor={inputId}
                >
                  {field.label}
                </label>
                {field.multiline ? (
                  <textarea
                    aria-invalid={Boolean(error)}
                    className="mt-1 block max-h-[40dvh] min-h-[120px] w-full resize-none bg-transparent text-[15px] leading-7 font-medium text-label outline-none [field-sizing:content] placeholder:text-label-faint"
                    id={inputId}
                    placeholder={field.placeholder}
                    {...register(field.name)}
                  />
                ) : (
                  <input
                    aria-invalid={Boolean(error)}
                    className={cn(
                      "mt-1 block h-7 w-full bg-transparent text-[15px] font-medium text-label outline-none placeholder:font-medium placeholder:text-label-faint",
                      error && "shadow-[0_1.5px_0_var(--ios-red)]"
                    )}
                    id={inputId}
                    placeholder={field.placeholder}
                    {...register(field.name)}
                  />
                )}
                {error ? (
                  <p className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-ios-red-deep" role="alert">
                    <CircleAlert aria-hidden="true" className="size-3.5" strokeWidth={2.4} />
                    {error}
                  </p>
                ) : null}
              </div>
            )
          })}
        </div>
        <p className="px-1 pt-1 text-[11px] font-normal text-label-quaternary">
          کارفرماها این اطلاعات رو روی پروفایل و درخواست‌هات می‌بینن.
        </p>
        <button className="sr-only" type="submit">
          ذخیره
        </button>
      </form>
    </Sheet>
  )
}
