"use client"
/* eslint-disable @next/next/no-img-element -- static design assets exported from Figma */

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { GlassIconButton, IosButton } from "@/components/ios/ios-button"
import { Expand } from "@/components/ios/form"
import { Sheet, Spinner } from "@/components/ios/sheet"
import { faDigits } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

/* Design preview of «ورود و ثبت‌نام» (nothing is sent anywhere; the demo code is DEMO_CODE). */

export type LoginStep = "phone" | "otp" | "welcome"

export type LoginPreset = {
  step?: LoginStep
  phone?: string
  focus?: boolean
  code?: string
  wrong?: boolean
  identitySheet?: boolean
}

const DEMO_CODE = "48216"
const CODE_LENGTH = 5
const RESEND_SECONDS = 60
const PROFILE_HREF = "/preview/profile"
const HOME_HREF = "/"

const INPUT_SHADOW = "shadow-[0_8px_24px_rgb(0_0_0/0.04),0_1px_3px_rgb(0_0_0/0.04)]"

/** Turns Persian/Arabic digits into ASCII and drops everything else. */
function asciiDigits(raw: string) {
  return raw
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/\D/g, "")
}

/** Keeps the 10 national digits of a mobile number, whatever digits or prefix were typed or pasted. */
function normalizePhone(raw: string) {
  let digits = asciiDigits(raw)
  if (digits.startsWith("0098")) digits = digits.slice(4)
  else if (digits.startsWith("98") && digits.length > 10) digits = digits.slice(2)
  if (digits.startsWith("0")) digits = digits.slice(1)
  return digits.slice(0, 10)
}

function formatPhone(digits: string) {
  const parts = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 10)].filter(Boolean)
  return faDigits(parts.join(" "))
}

const isValidPhone = (digits: string) => /^9\d{9}$/.test(digits)
const looksWrong = (digits: string) => digits.length > 0 && !digits.startsWith("9")

/** Lavender wash with the faint work-icons pattern, shared by every step. */
function LoginBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-[#c8d7ff] via-[#e6e4fb] via-45% to-grouped"
    >
      <div className="absolute inset-x-0 top-0 h-[300px] bg-[url('/figma/profile/hero-pattern.svg')] bg-[length:390px_369px] bg-top bg-repeat-x opacity-80 [mask-image:linear-gradient(to_bottom,black_45%,transparent)]" />
    </div>
  )
}

function Wordmark() {
  return <img alt="جابینو" className="h-[35px] w-[108px] self-center" src="/figma/login/wordmark.svg" />
}

function Title({ children, size = 24 }: { children: React.ReactNode; size?: 24 | 28 }) {
  return (
    <h1
      className={cn(
        "text-center leading-[1.5] font-semibold text-label",
        size === 28 ? "text-[28px]" : "text-[24px]"
      )}
    >
      {children}
    </h1>
  )
}

function Subtitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-center text-[14px] leading-[1.5] text-label-quaternary", className)}>{children}</p>
}

function TextAction({ children, onClick, className }: { children: React.ReactNode; onClick: () => void; className?: string }) {
  return (
    <button
      className={cn(
        "ios-press inline-flex h-11 items-center self-center rounded-full px-3 text-[14px] font-medium text-ios-blue outline-none focus-visible:ring-4 focus-visible:ring-ios-blue/25",
        className
      )}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  )
}

/* ───────────────────────── ۱–۴ · phone ───────────────────────── */

function PhoneStep({
  phone,
  setPhone,
  autoFocus,
  sending,
  onSubmit,
  onIdentity,
  inputRef,
}: {
  phone: string
  setPhone: (value: string) => void
  autoFocus: boolean
  sending: boolean
  onSubmit: () => void
  onIdentity: () => void
  inputRef: React.RefObject<HTMLInputElement | null>
}) {
  const [focused, setFocused] = useState(autoFocus)
  const valid = isValidPhone(phone)
  const wrong = looksWrong(phone)

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus({ preventScroll: true })
  }, [autoFocus, inputRef])

  return (
    <div className="flex flex-1 flex-col">
      <div className="ios-stagger flex flex-col">
        <Wordmark />
        <div className="mt-[19px]">
          <Title>ورود به جابینو</Title>
        </div>
        <Subtitle className="mt-1">اگه اولین بارته، حسابت خودکار ساخته می‌شه.</Subtitle>

        <form
          className="mt-[31px] flex flex-col"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            if (valid && !sending) onSubmit()
          }}
        >
          <label
            className={cn(
              "flex h-14 cursor-text items-center gap-3 rounded-[28px] bg-white px-5 transition-shadow duration-300",
              INPUT_SHADOW,
              focused && "shadow-[0_8px_24px_rgb(0_0_0/0.06),0_0_0_3px_rgb(0_122_255/0.12)]",
              wrong && "shadow-[0_8px_24px_rgb(0_0_0/0.04),0_0_0_3px_rgb(255_59_48/0.12)]"
            )}
            dir="ltr"
          >
            <span className={cn("shrink-0 text-[16px] font-medium transition-colors", wrong ? "text-ios-red" : "text-label")}>
              +۹۸
            </span>
            <span aria-hidden="true" className="h-5 w-px shrink-0 bg-[rgb(60_60_67/0.14)]" />
            <input
              aria-describedby="phone-help"
              aria-invalid={wrong}
              aria-label="شماره موبایل"
              autoComplete="tel-national"
              className={cn(
                "h-full min-w-0 flex-1 bg-transparent text-[17px] font-medium outline-none placeholder:font-normal placeholder:text-label-faint",
                "text-left placeholder-shown:text-[16px]",
                !focused && "placeholder-shown:text-right",
                wrong ? "text-ios-red caret-ios-red" : "text-label caret-ios-blue"
              )}
              dir="ltr"
              enterKeyHint="go"
              inputMode="numeric"
              name="phone"
              onBlur={() => setFocused(false)}
              onChange={(event) => setPhone(normalizePhone(event.target.value))}
              onFocus={() => setFocused(true)}
              placeholder={focused ? "۹۱۲ ۳۴۵ ۶۷۸۹" : "شماره موبایل"}
              ref={inputRef}
              type="tel"
              value={formatPhone(phone)}
            />
            <img
              alt=""
              aria-hidden="true"
              className={cn(
                "size-5 shrink-0 transition-[opacity,transform] duration-300 ease-ios-spring",
                valid ? "scale-100 opacity-100" : "scale-50 opacity-0"
              )}
              src="/figma/login/valid.svg"
            />
          </label>

          <Expand open={wrong}>
            <p className="px-5 pt-1.5 text-right text-[12px] leading-[1.5] text-ios-red" id="phone-help" role="alert">
              شماره موبایل با ۹ شروع می‌شه و ۱۰ رقمه.
            </p>
          </Expand>

          <IosButton
            aria-busy={sending}
            className={cn(
              "mt-4 w-full font-semibold transition-[opacity,background-color] duration-300",
              "disabled:bg-ios-blue disabled:text-white disabled:opacity-35",
              sending && "disabled:opacity-100"
            )}
            disabled={!valid || sending}
            size="lg"
            type="submit"
          >
            {sending ? <Spinner className="size-5" /> : "ادامه"}
          </IosButton>
        </form>

        <div aria-hidden="true" className="mt-4 flex h-5 items-center gap-3">
          <span className="h-px flex-1 bg-[rgb(60_60_67/0.14)]" />
          <span className="text-[12px] text-label-quaternary">یا</span>
          <span className="h-px flex-1 bg-[rgb(60_60_67/0.14)]" />
        </div>

        <IosButton className="mt-4 w-full gap-2 font-semibold" onClick={onIdentity} size="lg" variant="gray">
          ورود با هویتک
          <img alt="" aria-hidden="true" className="size-5" src="/figma/login/shield.svg" />
        </IosButton>
      </div>

      <p className="mt-auto pt-10 text-center text-[12px] leading-[1.5] text-label-quaternary">
        ادامه یعنی{" "}
        <Link className="font-medium text-ios-blue hover:opacity-70" href="/terms">
          «قوانین»
        </Link>{" "}
        و{" "}
        <Link className="font-medium text-ios-blue hover:opacity-70" href="/privacy">
          «حریم خصوصی»
        </Link>{" "}
        جابینو رو قبول داری.
      </p>
    </div>
  )
}

/* ───────────────────────── ۵–۶ · code ───────────────────────── */

function OtpStep({
  phone,
  initialCode,
  initialWrong,
  onBack,
  onVerified,
  onResend,
}: {
  phone: string
  initialCode: string
  initialWrong: boolean
  onBack: () => void
  onVerified: () => void
  onResend: () => void
}) {
  const [code, setCode] = useState(initialCode)
  const [wrong, setWrong] = useState(initialWrong)
  const [shakeKey, setShakeKey] = useState(0)
  const [checking, setChecking] = useState(false)
  const [focused, setFocused] = useState(false)
  const [seconds, setSeconds] = useState(initialWrong ? 0 : RESEND_SECONDS - 18)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (seconds <= 0) return
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [seconds])

  const verify = (value: string) => {
    setChecking(true)
    window.setTimeout(() => {
      setChecking(false)
      if (value === DEMO_CODE) {
        onVerified()
        return
      }
      setWrong(true)
      setShakeKey((key) => key + 1)
      navigator.vibrate?.(40)
    }, 450)
  }

  const handleChange = (raw: string) => {
    if (checking) return
    let digits = asciiDigits(raw).slice(0, CODE_LENGTH)
    if (wrong) {
      // a fresh attempt starts from the newly typed digit
      digits = digits.length > code.length ? digits.slice(-1) : ""
      setWrong(false)
    }
    setCode(digits)
    if (digits.length === CODE_LENGTH) verify(digits)
  }

  const resend = () => {
    setCode("")
    setWrong(false)
    setSeconds(RESEND_SECONDS)
    onResend()
    inputRef.current?.focus({ preventScroll: true })
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex h-11 items-center">
        <GlassIconButton className="bg-white/75" label="بازگشت" onClick={onBack}>
          <img alt="" aria-hidden="true" className="!size-[18px]" src="/figma/login/chevron-right.svg" />
        </GlassIconButton>
      </div>

      <div className="ios-stagger mt-[52px] flex flex-col">
        <Title>کد تأیید رو وارد کن</Title>
        <Subtitle className="mt-1">کد ۵ رقمی رو به این شماره پیامک کردیم</Subtitle>
        <div className="flex items-center justify-center gap-1.5">
          <span className="text-[14px] font-semibold text-label" dir="ltr">
            +۹۸ {formatPhone(phone)}
          </span>
          <span aria-hidden="true" className="text-[14px] text-label-faint">
            •
          </span>
          <button
            className="ios-press inline-flex h-8 items-center rounded-full px-1.5 text-[14px] font-medium text-ios-blue outline-none focus-visible:ring-4 focus-visible:ring-ios-blue/25"
            onClick={onBack}
            type="button"
          >
            ویرایش
          </button>
        </div>

        <label className="relative mt-5 flex cursor-text justify-center" dir="ltr">
          <input
            aria-describedby="otp-help"
            aria-invalid={wrong}
            aria-label="کد تأیید"
            autoComplete="one-time-code"
            className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
            inputMode="numeric"
            maxLength={CODE_LENGTH + 6}
            name="otp"
            onBlur={() => setFocused(false)}
            onChange={(event) => handleChange(event.target.value)}
            onFocus={() => setFocused(true)}
            ref={inputRef}
            type="text"
            value={code}
          />
          <span className={cn("flex gap-2.5", wrong && "ios-shake")} key={shakeKey}>
            {Array.from({ length: CODE_LENGTH }, (_, index) => {
              const digit = code[index]
              const active = focused && !wrong && !checking && index === Math.min(code.length, CODE_LENGTH - 1) && code.length < CODE_LENGTH
              const filled = Boolean(digit) || active
              return (
                <span
                  className={cn(
                    "flex h-[60px] w-14 items-center justify-center rounded-[18px] text-[24px] font-semibold transition-[background-color,box-shadow,color] duration-300 ease-ios",
                    wrong
                      ? "bg-[rgb(255_59_48/0.08)] text-ios-red"
                      : filled
                        ? cn("bg-white text-label", INPUT_SHADOW)
                        : "bg-white/55 text-label",
                    checking && "opacity-60"
                  )}
                  key={index}
                >
                  {digit ? (
                    <span className="animate-in zoom-in-75 fade-in duration-200">{faDigits(digit)}</span>
                  ) : active ? (
                    <span aria-hidden="true" className="h-6 w-0.5 animate-pulse rounded-[1px] bg-ios-blue" />
                  ) : null}
                </span>
              )
            })}
          </span>
        </label>

        <div className="mt-5 flex min-h-[64px] flex-col items-center" id="otp-help">
          {wrong ? (
            <div className="ios-swap flex flex-col items-center" role="alert">
              <p className="text-center text-[13px] leading-[1.5] text-ios-red">کد درست نیست؛ دوباره امتحان کن.</p>
              <TextAction onClick={resend}>ارسال دوباره کد</TextAction>
            </div>
          ) : checking ? (
            <p className="ios-swap flex items-center gap-2 text-[13px] leading-[1.5] text-label-quaternary">
              <Spinner className="size-4" />
              در حال بررسی…
            </p>
          ) : seconds > 0 ? (
            <p aria-live="off" className="text-center text-[13px] leading-[1.5] text-label-quaternary">
              ارسال دوباره تا {faDigits(seconds)} ثانیه
            </p>
          ) : (
            <TextAction className="-mt-3" onClick={resend}>
              ارسال دوباره کد
            </TextAction>
          )}
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────── ۷ · هویتک ───────────────────────── */

function IdentitySheet({
  open,
  onOpenChange,
  onDone,
  onUsePhone,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onDone: () => void
  onUsePhone: () => void
}) {
  const [redirecting, setRedirecting] = useState(false)

  useEffect(() => {
    if (!redirecting) return
    const timer = window.setTimeout(() => {
      setRedirecting(false)
      onDone()
    }, 1400)
    return () => window.clearTimeout(timer)
  }, [redirecting, onDone])

  return (
    <Sheet
      closeSide="end"
      hideTitle
      onOpenChange={(next) => {
        if (!next) setRedirecting(false)
        onOpenChange(next)
      }}
      open={open}
      title="ورود با هویتک"
    >
      <div className="flex flex-col items-center px-3 text-center">
        <img alt="" aria-hidden="true" className="ios-pop size-20" src="/figma/login/identity-3d.png" />
        <h2 className="mt-3.5 text-[20px] leading-[1.5] font-semibold text-label">ورود با هویتک</h2>
        <p className="mt-1.5 text-[14px] leading-[1.5] text-label-quaternary">
          برای تأیید هویت به اپ هویتک می‌ری و بعد از تأیید، خودکار به جابینو برمی‌گردی.
        </p>
        <IosButton
          aria-busy={redirecting}
          className="mt-6 w-full font-semibold disabled:bg-ios-blue disabled:text-white"
          disabled={redirecting}
          onClick={() => setRedirecting(true)}
          size="lg"
        >
          {redirecting ? (
            <>
              <Spinner className="size-5" />
              در حال رفتن به هویتک…
            </>
          ) : (
            "ادامه در هویتک"
          )}
        </IosButton>
        <TextAction className="mt-1" onClick={onUsePhone}>
          ورود با شماره موبایل
        </TextAction>
      </div>
    </Sheet>
  )
}

/* ───────────────────────── ۸ · خوش اومدی ───────────────────────── */

const BENEFITS = [
  { icon: "/figma/login/magic.svg", title: "پیشنهادهای دقیق‌تر", detail: "هر روز آگهی‌هایی که واقعاً به تو می‌خورن" },
  { icon: "/figma/login/person.svg", title: "کارفرماها پیدات می‌کنن", detail: "پروفایلت توی جستجوی کارفرماها دیده می‌شه" },
  { icon: "/figma/login/files.svg", title: "ارسال درخواست با یک لمس", detail: "دیگه برای هر آگهی فرم پر نمی‌کنی" },
]

function WelcomeStep() {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  return (
    <div className="flex flex-1 flex-col">
      <div className="ios-stagger mt-6 flex flex-col">
        <img alt="" aria-hidden="true" className="size-[120px] self-center" src="/figma/login/resume-3d.png" />
        <div className="mt-5">
          <Title size={28}>خوش اومدی به جابینو</Title>
        </div>
        <Subtitle className="mx-auto mt-1.5 max-w-[310px]">
          رزومه‌ت رو کامل کن تا پیشنهادهای دقیق‌تری بگیری و کارفرماها پیدات کنن.
        </Subtitle>

        <ul className={cn("mt-7 rounded-3xl bg-white px-4 py-1", INPUT_SHADOW)}>
          {BENEFITS.map((item, index) => (
            <li key={item.title}>
              {index > 0 ? <div aria-hidden="true" className="ms-12 h-[0.5px] bg-[rgb(60_60_67/0.18)]" /> : null}
              <div className="flex items-center gap-3 py-3.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-grouped">
                  <img alt="" aria-hidden="true" className="size-5" src={item.icon} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.5]">
                  <span className="text-[14px] font-semibold text-label">{item.title}</span>
                  <span className="text-[12px] text-label-quaternary">{item.detail}</span>
                </span>
              </div>
            </li>
          ))}
        </ul>

        <p className="mx-auto mt-3.5 max-w-[300px] text-center text-[12px] leading-[1.5] text-label-quaternary">
          حدود ۳ دقیقه وقت می‌بره. رزومه‌ی PDF داری؟{" "}
          <button
            className="font-medium text-ios-blue outline-none hover:opacity-70 focus-visible:underline"
            onClick={() => fileRef.current?.click()}
            type="button"
          >
            آپلودش کن
          </button>
          ، خودمون پرش می‌کنیم.
        </p>
        <input
          accept="application/pdf"
          className="hidden"
          onChange={(event) => {
            if (!event.target.files?.length) return
            showToast("رزومه‌ت رسید", "success", { description: "دستیار داره پروفایلت رو از روش پر می‌کنه" })
            router.push(PROFILE_HREF)
          }}
          ref={fileRef}
          type="file"
        />
      </div>

      <div className="ios-enter mt-auto flex flex-col pt-8 [animation-delay:320ms]">
        <IosButton asChild className="w-full font-semibold" size="lg">
          <Link href={PROFILE_HREF}>تکمیل رزومه</Link>
        </IosButton>
        <TextAction className="mt-1" onClick={() => router.push(HOME_HREF)}>
          فعلاً نه، بعداً
        </TextAction>
      </div>
    </div>
  )
}

/* ───────────────────────── flow ───────────────────────── */

export function LoginFlow({ preset }: { preset: LoginPreset }) {
  const [step, setStep] = useState<LoginStep>(preset.step ?? "phone")
  const [phone, setPhone] = useState(preset.phone ?? "")
  const [sending, setSending] = useState(false)
  const [identityOpen, setIdentityOpen] = useState(Boolean(preset.identitySheet))
  const [refocusPhone, setRefocusPhone] = useState(Boolean(preset.focus))
  const phoneRef = useRef<HTMLInputElement>(null)

  const sendCode = () => {
    showToast("پیامک جابینو", "default", { description: `کد ورودت: ${faDigits(DEMO_CODE)}` })
  }

  const submitPhone = () => {
    setSending(true)
    window.setTimeout(() => {
      setSending(false)
      setStep("otp")
      sendCode()
    }, 700)
  }

  const backToPhone = () => {
    setRefocusPhone(true)
    setStep("phone")
  }

  const verified = () => {
    window.scrollTo({ top: 0 })
    setStep("welcome")
  }

  return (
    <div className="relative isolate flex min-h-dvh flex-1 flex-col overflow-hidden bg-grouped">
      <LoginBackdrop />
      <main
        className="relative mx-auto flex w-full max-w-[430px] flex-1 flex-col px-5 pt-[calc(max(12px,env(safe-area-inset-top))+42px)] pb-[max(24px,env(safe-area-inset-bottom))] lg:pt-16"
      >
        {step === "otp" ? (
          <div className="ios-swap -mt-[42px] flex flex-1 flex-col lg:mt-0" key="otp">
            <OtpStep
              initialCode={preset.code ?? ""}
              initialWrong={Boolean(preset.wrong)}
              onBack={backToPhone}
              onResend={sendCode}
              onVerified={verified}
              phone={phone}
            />
          </div>
        ) : step === "welcome" ? (
          <div className="ios-swap flex flex-1 flex-col" key="welcome">
            <WelcomeStep />
          </div>
        ) : (
          <div className="ios-swap flex flex-1 flex-col" key="phone">
            <PhoneStep
              autoFocus={refocusPhone}
              inputRef={phoneRef}
              onIdentity={() => setIdentityOpen(true)}
              onSubmit={submitPhone}
              phone={phone}
              sending={sending}
              setPhone={setPhone}
            />
          </div>
        )}
      </main>

      <IdentitySheet
        onDone={() => {
          setIdentityOpen(false)
          verified()
        }}
        onOpenChange={setIdentityOpen}
        onUsePhone={() => {
          setIdentityOpen(false)
          window.setTimeout(() => phoneRef.current?.focus({ preventScroll: true }), 420)
        }}
        open={identityOpen}
      />
    </div>
  )
}
