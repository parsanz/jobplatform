"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef } from "react"

import { fa } from "@/lib/i18n/fa"
import { showToast } from "@/stores/toast-store"
import { useAuthHydrated, useAuthStore } from "@/stores/auth-store"

type RequireAuthProps = {
  allowedRole: "job_seeker" | "employer"
  children: React.ReactNode
}

const roleHome: Record<"job_seeker" | "employer", string> = {
  job_seeker: "/seeker/profile",
  employer: "/employer/jobs",
}

export function RequireAuth({ allowedRole, children }: RequireAuthProps) {
  const router = useRouter()
  const pathname = usePathname()
  const hasHydrated = useAuthHydrated()
  const user = useAuthStore((state) => state.user)
  const hasHandledWrongRole = useRef(false)

  useEffect(() => {
    hasHandledWrongRole.current = false
  }, [pathname])

  useEffect(() => {
    if (!hasHydrated) {
      return
    }

    if (!user) {
      const next = encodeURIComponent(pathname)
      router.replace(`/login?next=${next}`)
      return
    }

    if (user.role !== allowedRole) {
      if (!hasHandledWrongRole.current) {
        hasHandledWrongRole.current = true
        showToast(fa.routeGuard.accessDenied, "destructive")
      }
      router.replace(roleHome[user.role])
    }
  }, [allowedRole, hasHydrated, pathname, router, user])

  if (!hasHydrated) {
    return (
      <div className="flex w-full items-center justify-center py-12 text-sm text-muted-foreground">
        {fa.states.loading}
      </div>
    )
  }

  if (!user || user.role !== allowedRole) {
    return null
  }

  return children
}
