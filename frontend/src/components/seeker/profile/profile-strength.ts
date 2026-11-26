import { faDigits } from "@/lib/format/fa"
import type { SeekerProfile } from "@/lib/validations/seeker-profile"

import type { ProfileExtras } from "./types"

export const SKILLS_TARGET = 8

export type StrengthTaskId = "photo" | "skills" | "email" | "resume" | "bio" | "headline" | "location"

export type StrengthTask = {
  id: StrengthTaskId
  label: string
  doneLabel: string
  gain: number
  done: boolean
}

export type ProfileStrength = {
  percent: number
  remaining: number
  tasks: StrengthTask[]
}

/**
 * Profile strength = 100 minus the weight of every unfinished task.
 * The order of tasks is also their display priority.
 */
export function computeProfileStrength(profile: SeekerProfile, extras: ProfileExtras): ProfileStrength {
  const missingSkills = Math.max(0, SKILLS_TARGET - profile.skills.length)
  const tasks: StrengthTask[] = [
    { id: "photo", label: "افزودن عکس پروفایل", doneLabel: "عکس پروفایل", gain: 10, done: Boolean(extras.photoUrl) },
    {
      id: "skills",
      label: `افزودن ${faDigits(missingSkills)} مهارت دیگه`,
      doneLabel: "مهارت‌ها",
      gain: 10,
      done: missingSkills === 0,
    },
    ...(extras.emailVerified === undefined
      ? []
      : [
          {
            id: "email" as const,
            label: "تأیید ایمیل",
            doneLabel: "تأیید ایمیل",
            gain: 10,
            done: extras.emailVerified,
          },
        ]),
    { id: "resume", label: "آپلود رزومه", doneLabel: "آپلود رزومه", gain: 15, done: Boolean(profile.resume) },
    { id: "bio", label: "نوشتن درباره‌ی من", doneLabel: "درباره‌ی من", gain: 10, done: profile.bio.trim().length > 0 },
    {
      id: "headline",
      label: "افزودن عنوان شغلی",
      doneLabel: "عنوان شغلی",
      gain: 10,
      done: profile.headline.trim().length > 0,
    },
    { id: "location", label: "افزودن شهر", doneLabel: "شهر", gain: 5, done: profile.location.trim().length > 0 },
  ]

  const missingWeight = tasks.filter((task) => !task.done).reduce((sum, task) => sum + task.gain, 0)
  return {
    percent: 100 - missingWeight,
    remaining: tasks.filter((task) => !task.done).length,
    tasks,
  }
}

/** Unfinished tasks first, then finished ones, at most `limit` rows (like the Figma checklist). */
export function visibleStrengthTasks(strength: ProfileStrength, limit = 4): StrengthTask[] {
  const open = strength.tasks.filter((task) => !task.done)
  const done = strength.tasks.filter((task) => task.done)
  return [...open, ...done].slice(0, limit)
}
