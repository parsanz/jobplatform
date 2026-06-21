"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"

import { useAuthStore } from "@/stores/auth-store"

type RequireAuthProps = {
  allowedRole: "job_seeker" | "employer"
  children: React.ReactNode
}

export function RequireAuth({ allowedRole, children }: RequireAuthProps) {
  const router = useRouter()
  const pathname = usePathname()
  const user = useAuthStore((state) => state.user)

  useEffect(() => {
    if (!user) {
      const next = encodeURIComponent(pathname)
      router.replace(`/login?next=${next}`)
      return
    }

    if (user.role !== allowedRole) {
      router.replace("/")
    }
  }, [allowedRole, pathname, router, user])

  if (!user || user.role !== allowedRole) {
    return null
  }

  return children
}
