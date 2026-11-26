"use client"

/* eslint-disable @next/next/no-img-element -- static design asset */

import { useRef, useState } from "react"
import { Camera, ChevronLeft, CircleAlert, Lock, Upload, X } from "lucide-react"

import { IosButton } from "@/components/ios/ios-button"
import { IosSwitch } from "@/components/ios/ios-switch"
import { Sheet, Spinner } from "@/components/ios/sheet"
import { faFileSize } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import type { SeekerProfile } from "@/lib/validations/seeker-profile"
import { showToast } from "@/stores/toast-store"

import type { UploadOptions } from "./types"

const MAX_SIZE_BYTES = 5 * 1024 * 1024

type Status = "idle" | "ready" | "uploading" | "error"

type ResumeSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  hasResume: boolean
  showAutofill?: boolean
  onUpload: (file: File, options: UploadOptions) => Promise<SeekerProfile>
  /** Called after a successful save; `autofill` = user wants extracted data reviewed. */
  onUploaded?: (autofill: boolean) => void
}

function validate(file: File): { title: string; help: string } | null {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
  if (!isPdf) {
    return { title: "فقط فایل PDF قبول می‌شه", help: "فایلت رو به PDF تبدیل کن و دوباره انتخاب کن" }
  }
  if (file.size > MAX_SIZE_BYTES) {
    return {
      title: `${faFileSize(file.size)}؛ بیشتر از حد مجاز (۵ مگابایت)`,
      help: "فایل رو فشرده کن یا نسخه‌ی سبک‌تری بساز",
    }
  }
  return null
}

export function ResumeSheet({ open, onOpenChange, hasResume, showAutofill, onUpload, onUploaded }: ResumeSheetProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const scanRef = useRef<HTMLInputElement>(null)
  const [scanning, setScanning] = useState(false)
  const abortRef = useRef<AbortController | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [status, setStatus] = useState<Status>("idle")
  const [error, setError] = useState<{ title: string; help: string } | null>(null)
  const [progress, setProgress] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [autofill, setAutofill] = useState(true)

  const resetState = () => {
    abortRef.current?.abort()
    setFile(null)
    setStatus("idle")
    setError(null)
    setProgress(0)
  }

  const pick = (picked: File | undefined) => {
    if (!picked) return
    const problem = validate(picked)
    setFile(picked)
    setProgress(0)
    setError(problem)
    setStatus(problem ? "error" : "ready")
  }

  const save = async () => {
    if (!file || status !== "ready") return
    const controller = new AbortController()
    abortRef.current = controller
    setStatus("uploading")
    setProgress(0)
    try {
      await onUpload(file, { signal: controller.signal, onProgress: setProgress })
      setProgress(1)
      const review = Boolean(showAutofill && autofill)
      if (!review) {
        showToast("رزومه ذخیره شد", "success", {
          description: "کارفرماها از این به بعد این نسخه رو می‌بینن",
        })
      }
      onOpenChange(false)
      resetState()
      onUploaded?.(review)
    } catch {
      if (controller.signal.aborted) {
        setStatus("ready")
        setProgress(0)
        return
      }
      setStatus("error")
      setError({ title: "آپلود انجام نشد", help: "اتصال اینترنت رو بررسی کن و دوباره امتحان کن" })
    } finally {
      abortRef.current = null
    }
  }

  /** Photos of a paper resume → one PDF, then the normal save flow. */
  const handleScan = async (files: FileList | null) => {
    if (!files?.length) return
    const images = Array.from(files).filter((item) => item.type.startsWith("image/"))
    if (images.length === 0) {
      showToast("فقط عکس قبول می‌شه", "destructive")
      return
    }
    setScanning(true)
    try {
      const { imagesToPdf } = await import("@/lib/pdf/images-to-pdf")
      const stamp = new Date().toISOString().slice(0, 10)
      pick(await imagesToPdf(images, `Scanned-Resume-${stamp}.pdf`))
    } catch {
      showToast("تبدیل عکس به PDF انجام نشد", "destructive", { description: "یه عکس دیگه امتحان کن" })
    } finally {
      setScanning(false)
    }
  }

  const tone = status === "error" ? "error" : dragging ? "active" : "idle"

  return (
    <Sheet
      description="کارفرماها قبل از هر چیز رزومه‌ات رو می‌بینن"
      onOpenChange={(next) => {
        if (!next) resetState()
        onOpenChange(next)
      }}
      open={open}
      title={hasResume ? "جایگزینی رزومه" : "آپلود رزومه"}
    >
      <div className="flex flex-col gap-[18px]">
        <input
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={(event) => {
            pick(event.target.files?.[0])
            event.target.value = ""
          }}
          ref={inputRef}
          tabIndex={-1}
          type="file"
        />

        {/* Drop zone: click or drag a file onto it */}
        <div
          className={cn(
            "flex flex-col items-center gap-2 rounded-[20px] border-[1.5px] border-dashed px-5 pt-[22px] pb-5 text-center transition-colors duration-300",
            tone === "idle" && "border-[#9cc3ff] bg-[#f5f9ff]",
            tone === "active" && "border-ios-blue bg-tint-blue",
            tone === "error" && "border-[#ffb4ae] bg-[#fffafa]"
          )}
          onDragLeave={() => setDragging(false)}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            if (status !== "uploading") pick(event.dataTransfer.files?.[0])
          }}
        >
          <img
            alt=""
            className={cn("h-[58px] w-[50px] transition-transform duration-300 ease-ios-spring", dragging && "-translate-y-1 scale-110")}
            src="/figma/profile/pdf-3d.svg"
          />
          <p className="text-[15px] font-semibold text-label">
            {dragging ? "فایل رو اینجا رها کن" : "فایل رزومه‌ات رو انتخاب کن"}
          </p>
          <p className="text-[12px] font-normal whitespace-pre text-label-tertiary">
            فقط PDF{"  •  "}حداکثر ۵ مگابایت
          </p>
          <IosButton
            className="mt-1"
            disabled={status === "uploading"}
            onClick={() => inputRef.current?.click()}
            size="xs"
          >
            <Upload aria-hidden="true" strokeWidth={2.4} />
            انتخاب فایل
          </IosButton>
        </div>

        <input
          accept="image/*"
          capture="environment"
          className="sr-only"
          multiple
          onChange={(event) => {
            void handleScan(event.target.files)
            event.target.value = ""
          }}
          ref={scanRef}
          tabIndex={-1}
          type="file"
        />
        <button
          aria-busy={scanning}
          className="ios-press flex items-center justify-between gap-3 rounded-2xl bg-grouped px-3.5 py-3 text-start outline-none hover:bg-[#ececf1] focus-visible:ring-2 focus-visible:ring-ios-blue/40 disabled:opacity-60"
          disabled={scanning || status === "uploading"}
          onClick={() => scanRef.current?.click()}
          type="button"
        >
          <span className="flex items-center gap-3">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-white text-ios-blue">
              {scanning ? <Spinner className="size-[18px]" /> : <Camera aria-hidden="true" className="size-[19px]" strokeWidth={1.8} />}
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-[14px] font-medium text-label">
                {scanning ? "در حال ساخت PDF…" : "رزومه‌ی کاغذی داری؟"}
              </span>
              <span className="text-[12px] font-normal text-label-tertiary">
                با دوربین ازش عکس بگیر، ما به PDF تبدیلش می‌کنیم
              </span>
            </span>
          </span>
          <ChevronLeft aria-hidden="true" className="size-4 shrink-0 text-label-faint" strokeWidth={2.2} />
        </button>

        {file ? (
          <div
            aria-live="polite"
            className={cn(
              "flex flex-col gap-2.5 rounded-2xl border p-3.5 animate-in fade-in-0 slide-in-from-bottom-2 duration-300",
              status === "error" ? "border-[#ffc9c6] bg-tint-red" : "border-hairline bg-white"
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <img alt="" className="h-9 w-[30px] shrink-0" src="/figma/profile/pdf-3d.svg" />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="truncate text-start text-[13px] font-medium text-label" dir="ltr">
                    {file.name}
                  </p>
                  {status === "error" && error ? (
                    <p className="text-[11px] font-medium text-ios-red-deep">{error.title}</p>
                  ) : status === "uploading" ? (
                    <p className="text-[11px] font-normal text-label-tertiary">
                      در حال آپلود…  {faFileSize(file.size * progress)} از {faFileSize(file.size)}
                    </p>
                  ) : (
                    <p className="text-[11px] font-normal text-label-tertiary">
                      {faFileSize(file.size)} · آماده‌ی ذخیره
                    </p>
                  )}
                </div>
              </div>
              {status === "error" ? (
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[#ffe3e0] text-ios-red-deep">
                  <CircleAlert aria-hidden="true" className="size-3.5" strokeWidth={2.4} />
                </span>
              ) : (
                <button
                  aria-label={status === "uploading" ? "لغو آپلود" : "حذف فایل"}
                  className="ios-press inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-grouped text-label-tertiary outline-none hover:text-label focus-visible:ring-2 focus-visible:ring-ios-blue/40"
                  onClick={() => (status === "uploading" ? abortRef.current?.abort() : resetState())}
                  type="button"
                >
                  <X aria-hidden="true" className="size-[11px]" strokeWidth={3} />
                </button>
              )}
            </div>

            {status === "uploading" ? (
              <div className="relative h-1.5 overflow-hidden rounded-full bg-hairline">
                <div
                  className="absolute inset-y-0 start-0 rounded-full bg-ios-blue transition-[width] duration-300 ease-out"
                  style={{ width: `${Math.max(4, progress * 100)}%` }}
                />
              </div>
            ) : null}

            {status === "error" && error ? (
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-normal text-label-tertiary">{error.help}</p>
                <button
                  className="shrink-0 rounded-md text-[13px] font-semibold text-ios-blue outline-none hover:opacity-70 focus-visible:ring-2 focus-visible:ring-ios-blue/40"
                  onClick={() => inputRef.current?.click()}
                  type="button"
                >
                  انتخاب فایل دیگه
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {showAutofill ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <label className="text-[14px] font-medium text-label" htmlFor="resume-autofill">
                اطلاعات رزومه خودکار وارد پروفایلم بشه
              </label>
              <p className="text-[12px] font-normal text-label-quaternary">قبل از ذخیره، همه‌چیز رو خودت بررسی می‌کنی</p>
            </div>
            <IosSwitch checked={autofill} id="resume-autofill" onCheckedChange={setAutofill} />
          </div>
        ) : null}

        <IosButton
          aria-busy={status === "uploading"}
          disabled={status === "idle" || status === "error"}
          onClick={() => void save()}
          size="lg"
        >
          {status === "uploading" ? (
            <>
              <Spinner className="size-5" />
              در حال آپلود…
            </>
          ) : (
            "ذخیره‌ی رزومه"
          )}
        </IosButton>

        <p className="flex items-center justify-center gap-[5px] text-center text-[11px] font-normal text-label-quaternary">
          <Lock aria-hidden="true" className="size-[13px] shrink-0" strokeWidth={2.2} />
          رزومه‌ات فقط برای کارفرماهایی که بهشون درخواست می‌دی قابل دانلوده
        </p>
      </div>
    </Sheet>
  )
}
