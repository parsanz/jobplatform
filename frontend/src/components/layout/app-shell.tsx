"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { ToastProvider } from "@/components/shared/toast-provider"
import { apiClient } from "@/lib/api/client"
import { fa } from "@/lib/i18n/fa"
import { cn } from "@/lib/utils"
import { useAuthHydrated, useAuthStore } from "@/stores/auth-store"

type AppShellProps = {
  children: React.ReactNode
}

const guestNav = [
  { href: "/jobs", label: fa.nav.jobs },
  { href: "/login", label: fa.nav.signIn },
  { href: "/register/seeker", label: fa.nav.registerSeeker },
  { href: "/register/employer", label: fa.nav.registerEmployer },
]

const seekerNav = [
  { href: "/jobs", label: fa.nav.jobs },
  { href: "/seeker/applications", label: fa.nav.myApplications },
  { href: "/seeker/profile", label: fa.nav.profile },
]

const employerNav = [
  { href: "/employer/jobs", label: fa.nav.employerJobs },
  { href: "/employer/applicants", label: fa.nav.employerApplicants },
  { href: "/employer/company", label: fa.nav.employerCompany },
]

export function AppShell({ children }: AppShellProps) {
  const router = useRouter()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const hasHydrated = useAuthHydrated()
  const user = useAuthStore((state) => state.user)
  const clearSession = useAuthStore((state) => state.clearSession)
  const sessionUser = hasHydrated ? user : null
  const isSeeker = sessionUser?.role === "job_seeker"
  const isEmployer = sessionUser?.role === "employer"
  const publicNav = isSeeker ? seekerNav : isEmployer ? employerNav : guestNav
  const isAuthenticated = isSeeker || isEmployer

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
  }

  const handleLogout = async () => {
    try {
      await apiClient.post("/auth/logout/")
    } catch {
      // Clear local session even if the server call fails.
    }
    clearSession()
    router.push("/")
  }

  return (
    <ToastProvider>
      <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only absolute start-4 top-4 z-50 rounded-md bg-card px-3 py-2 text-sm text-foreground focus:not-sr-only focus:outline-none focus:ring-2 focus:ring-primary"
      >
        {fa.app.skipToContent}
      </a>
      <header className="border-b border-primary/15 bg-gradient-to-b from-highlight/80 via-card to-card shadow-sm shadow-primary/5">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <Link className="text-xl font-bold brand-gradient-text" href="/">
            {fa.app.name}
          </Link>
          <button
            aria-controls="mobile-nav"
            aria-expanded={isMobileMenuOpen}
            aria-label={fa.app.toggleMenu}
            className="rounded-lg border border-primary/20 bg-card px-3 py-2 text-sm text-primary shadow-sm transition-colors hover:bg-highlight md:hidden"
            onClick={() => setIsMobileMenuOpen((current) => !current)}
            type="button"
          >
            {fa.app.menu}
          </button>
          <nav className="hidden items-center gap-2 md:flex">
            {publicNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors",
                  "hover:bg-highlight hover:text-primary"
                )}
              >
                {item.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <button
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-highlight hover:text-primary"
                onClick={() => void handleLogout()}
                type="button"
              >
                {fa.nav.signOut}
              </button>
            ) : null}
          </nav>
        </div>
        <nav
          id="mobile-nav"
          className={`${isMobileMenuOpen ? "block" : "hidden"} border-t border-primary/10 bg-card/95 px-6 py-3 md:hidden`}
        >
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-2">
            {publicNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-highlight hover:text-primary"
                onClick={closeMobileMenu}
              >
                {item.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <button
                className="rounded-lg px-3 py-2 text-start text-sm font-medium text-muted-foreground transition-colors hover:bg-highlight hover:text-primary"
                onClick={() => {
                  void handleLogout()
                  closeMobileMenu()
                }}
                type="button"
              >
                {fa.nav.signOut}
              </button>
            ) : null}
          </div>
        </nav>
      </header>

      <main id="main-content" className="mx-auto flex w-full max-w-6xl flex-1 px-6 py-8">
        {children}
      </main>

      <footer className="border-t border-primary/15 bg-gradient-to-t from-highlight/40 to-card">
        <div className="mx-auto w-full max-w-6xl px-6 py-5 text-sm text-muted-foreground">
          {fa.app.footer}
        </div>
      </footer>
      </div>
    </ToastProvider>
  )
}
