"use client"

import { useSearchParams } from "next/navigation"

import { LoginFlow, type LoginPreset } from "@/components/seeker/login/login-flow"

/**
 * «ورود و ثبت‌نام» design preview. Every frame of the Figma section can be opened directly:
 * ?state=focus | valid | invalid | identity, ?step=otp (&state=wrong), ?step=welcome.
 */
export function LoginPreview() {
  const params = useSearchParams()
  const step = params.get("step")
  const state = params.get("state")

  let preset: LoginPreset = {}
  if (step === "otp") {
    preset = state === "wrong"
      ? { step: "otp", phone: "9124872210", code: "48219", wrong: true }
      : { step: "otp", phone: "9124872210", code: state === "typing" ? "48" : "" }
  } else if (step === "welcome") {
    preset = { step: "welcome" }
  } else if (state === "focus") {
    preset = { focus: true }
  } else if (state === "valid") {
    preset = { phone: "9124872210", focus: true }
  } else if (state === "invalid") {
    preset = { phone: "81248722", focus: true }
  } else if (state === "identity") {
    preset = { identitySheet: true }
  }

  // keyed so switching presets in the address bar starts the flow fresh
  return <LoginFlow key={`${step}-${state}`} preset={preset} />
}
