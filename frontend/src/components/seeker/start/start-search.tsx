"use client"
/* eslint-disable @next/next/no-img-element -- static design assets exported from Figma */

import { X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { Chip } from "@/components/ios/chip"
import { GlassIconButton, IosButton } from "@/components/ios/ios-button"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import { SEARCH_SUGGESTIONS, VOICE_DEMO, type Role } from "./start-data"

const A = "/figma/start"
const OPEN_MS = 640

type Recognition = {
  lang: string
  interimResults: boolean
  continuous: boolean
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
}

function createRecognition(): Recognition | null {
  if (typeof window === "undefined") return null
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition
  return Ctor ? new Ctor() : null
}

/**
 * Search for people who'd rather say or type it than use the map. Grows out of the mic button as a circle,
 * starts listening right away, and falls back to typing (and to a demo phrase where the browser can't listen).
 */
export function StartSearch({
  role,
  origin,
  onClose,
  onSearch,
}: {
  role: Role
  origin: { x: number; y: number }
  onClose: () => void
  /** Show the result on the map instead of leaving the page. */
  onSearch?: (query: string) => void
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState("")
  const [listening, setListening] = useState(true)
  const inputRef = useRef<HTMLInputElement>(null)
  const recognitionRef = useRef<Recognition | null>(null)
  const timers = useRef<number[]>([])

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
  }

  // Reveal on the next frame so the circle can grow from the button.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setOpen(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  const stopListening = () => {
    clearTimers()
    recognitionRef.current?.abort()
    recognitionRef.current = null
    setListening(false)
  }

  const startListening = () => {
    clearTimers()
    setListening(true)
    const recognition = createRecognition()
    if (recognition) {
      recognition.lang = "fa-IR"
      recognition.interimResults = true
      recognition.continuous = false
      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((result) => result[0]?.transcript ?? "")
          .join(" ")
          .trim()
        setText(transcript)
      }
      recognition.onerror = () => {
        recognitionRef.current = null
        setListening(false)
        inputRef.current?.focus()
      }
      recognition.onend = () => {
        recognitionRef.current = null
        setListening(false)
      }
      recognitionRef.current = recognition
      try {
        recognition.start()
        return
      } catch {
        recognitionRef.current = null
      }
    }
    // No speech recognition here: type out a sample phrase so the flow can still be felt.
    const phrase = VOICE_DEMO[role]
    setText("")
    let index = 0
    const typeNext = () => {
      index += 1
      setText(phrase.slice(0, index))
      if (index < phrase.length) timers.current.push(window.setTimeout(typeNext, 45))
      else timers.current.push(window.setTimeout(() => setListening(false), 420))
    }
    timers.current.push(window.setTimeout(typeNext, 1300))
  }

  // Listen as soon as it opens (it was opened from the mic).
  useEffect(() => {
    const id = window.setTimeout(startListening, OPEN_MS - 120)
    return () => {
      window.clearTimeout(id)
      clearTimers()
      recognitionRef.current?.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on mount
  }, [])

  const close = () => {
    stopListening()
    setOpen(false)
    window.setTimeout(onClose, OPEN_MS - 80)
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- close is stable enough for a keydown listener
  }, [])

  const submit = (value = text) => {
    const query = value.trim()
    if (!query) return
    if (onSearch) {
      onSearch(query)
      close()
    } else if (role === "seeker") {
      router.push(`/preview/jobs?q=${encodeURIComponent(query)}`)
    } else {
      showToast(`«${query}» رو برای مأموریت استخدام نگه داشتیم`, "success")
      close()
    }
  }

  const radius =
    typeof window === "undefined"
      ? 1200
      : Math.hypot(Math.max(origin.x, window.innerWidth - origin.x), Math.max(origin.y, window.innerHeight - origin.y))
  const suggestions = SEARCH_SUGGESTIONS[role]

  return (
    <div
      aria-label={role === "seeker" ? "جست‌وجوی کار" : "جست‌وجوی نیرو"}
      aria-modal="true"
      className="start-reveal fixed inset-0 z-50 flex flex-col overflow-y-auto bg-grouped"
      role="dialog"
      style={{ clipPath: `circle(${open ? radius + 40 : 26}px at ${origin.x}px ${origin.y}px)` }}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[360px] bg-gradient-to-b from-[#c8d7ff] via-[#e6e4fb] via-45% to-grouped" />

      <div className="relative mx-auto flex w-full max-w-[430px] flex-1 flex-col px-5 pt-[max(54px,calc(env(safe-area-inset-top)+10px))] pb-[max(24px,env(safe-area-inset-bottom))]">
        <div className="flex justify-end">
          <GlassIconButton label="بستن" onClick={close}>
            <X strokeWidth={2.2} />
          </GlassIconButton>
        </div>

        <h2
          className={cn(
            "mt-6 text-[28px] leading-[1.3] font-semibold text-label transition-[opacity,transform] duration-500 ease-ios",
            open ? "opacity-100" : "translate-y-3 opacity-0"
          )}
        >
          {role === "seeker" ? "چی دنبالشی؟" : "چه نیرویی لازم داری؟"}
        </h2>
        <p
          className={cn(
            "mt-1 text-[14px] text-label-secondary transition-opacity delay-100 duration-500",
            open ? "opacity-100" : "opacity-0"
          )}
        >
          {role === "seeker" ? "بگو یا بنویس؛ نزدیک‌ترین‌ها رو پیدا می‌کنیم." : "بگو یا بنویس؛ آدم‌های نزدیک کسب‌وکارت رو پیدا می‌کنیم."}
        </p>

        <form
          className="mt-6 flex h-[52px] items-center gap-2.5 rounded-[26px] bg-white ps-4 pe-1.5 shadow-[0_8px_24px_rgb(0_0_0/0.04),0_1px_3px_rgb(0_0_0/0.04)]"
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          <img alt="" className="size-[18px] shrink-0" src={`${A}/magic.svg`} />
          <input
            className="min-w-0 flex-1 bg-transparent text-[16px] text-label outline-none placeholder:text-label-tertiary"
            enterKeyHint="search"
            onChange={(event) => setText(event.target.value)}
            onFocus={() => listening && stopListening()}
            placeholder={role === "seeker" ? "مثلاً فروشندگی نزدیک خونه" : "مثلاً فروشنده برای شیفت عصر"}
            ref={inputRef}
            value={text}
          />
          {text ? (
            <button
              aria-label="پاک کردن"
              className="flex size-7 items-center justify-center rounded-full bg-ios-fill text-label-secondary"
              onClick={() => {
                setText("")
                inputRef.current?.focus()
              }}
              type="button"
            >
              <X className="size-3.5" strokeWidth={2.6} />
            </button>
          ) : null}
        </form>

        {/* Listening */}
        <div className="flex flex-col items-center pt-10 pb-6">
          <button
            aria-label={listening ? "توقف گوش دادن" : "گفتن با صدا"}
            aria-pressed={listening}
            className="ios-press relative flex size-[88px] items-center justify-center rounded-full bg-ios-blue outline-none focus-visible:ring-4 focus-visible:ring-ios-blue/25"
            onClick={() => (listening ? stopListening() : startListening())}
            type="button"
          >
            {listening ? (
              <>
                <span className="city-radar absolute inset-0 rounded-full bg-ios-blue/25" />
                <span className="city-radar is-late absolute inset-0 rounded-full bg-ios-blue/25" />
              </>
            ) : null}
            <img alt="" className="relative size-8" src={`${A}/mic-white.svg`} />
          </button>
          <div
            aria-hidden="true"
            className={cn("mt-6 flex h-7 items-center gap-1 transition-opacity duration-300", listening ? "opacity-100" : "opacity-0")}
          >
            {[0.5, 0.9, 0.65, 1, 0.75, 0.55, 0.85].map((height, index) => (
              <span
                className="voice-bar w-1 rounded-full bg-ios-blue"
                key={index}
                style={{
                  height: `${height * 28}px`,
                  animationDelay: `${index * -130}ms`,
                  animationDuration: `${700 + (index % 3) * 160}ms`,
                }}
              />
            ))}
          </div>
          <p aria-live="polite" className="mt-2 text-[13px] text-label-secondary">
            {listening ? "دارم گوش می‌دم…" : text ? "همینه؟ جست‌وجو رو بزن" : "برای گفتن، میکروفون رو بزن"}
          </p>
        </div>

        <p className="text-[13px] font-medium text-label">{role === "seeker" ? "پرطرفدار اطرافت" : "پرتقاضاترین‌های اطرافت"}</p>
        <div className="ios-stagger mt-2 flex flex-wrap gap-2">
          {suggestions.map((item) => (
            <Chip
              key={item}
              onClick={() => {
                stopListening()
                setText(item)
              }}
              selected={text === item}
            >
              {item}
            </Chip>
          ))}
        </div>

        <div className="mt-auto pt-8">
          <IosButton className="w-full" disabled={!text.trim()} onClick={() => submit()} size="lg">
            {role === "seeker" ? "جست‌وجو" : "اضافه به مأموریت"}
          </IosButton>
        </div>
      </div>
    </div>
  )
}
