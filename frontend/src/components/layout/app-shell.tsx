"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Menu, X, Plus } from "lucide-react"
import { useState } from "react"

import { DesktopHeader } from "@/components/layout/desktop-header"
import { SeekerTabBar } from "@/components/layout/seeker-tab-bar"
import { SiteFooter } from "@/components/layout/site-footer"
import { Button } from "@/components/ui/button"
import { useLogoutMutation } from "@/lib/api/hooks/auth/logout"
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
  { href: "/seeker", label: fa.nav.dashboard },
  { href: "/jobs", label: fa.nav.jobs },
  { href: "/seeker/saved", label: fa.nav.savedJobs },
  { href: "/seeker/recommended", label: fa.nav.recommendedJobs },
  { href: "/seeker/applications", label: fa.nav.myApplications },
  { href: "/seeker/profile", label: fa.nav.profile },
]

const employerNav = [
  { href: "/employer", label: fa.nav.dashboard },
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
  const logoutMutation = useLogoutMutation()
  const sessionUser = hasHydrated ? user : null
  const isSeeker = sessionUser?.role === "job_seeker"
  const isEmployer = sessionUser?.role === "employer"
  const publicNav = isSeeker ? seekerNav : isEmployer ? employerNav : guestNav
  const isAuthenticated = isSeeker || isEmployer
  const pathname = usePathname()
  // App-style screens draw their own full-bleed header; on phones they replace the site header.
  const isAppScreen =
    pathname === "/" ||
    pathname === "/seeker" ||
    pathname === "/seeker/profile" ||
    pathname === "/jobs" ||
    pathname.startsWith("/preview/")
  // Pushed detail screens with their own bottom action bar hide the tab bar, like iOS.
  const hasOwnBottomBar = ["/preview/job", "/preview/application", "/preview/picks", "/preview/login", "/preview/start", "/", "/seeker"].includes(pathname)
  const showTabBar = !hasOwnBottomBar && (isSeeker || pathname === "/" || pathname.startsWith("/preview/"))

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
  }

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync()
    } catch {
      // Clear local session even if the server call fails.
    }
    clearSession()
    closeMobileMenu()
    router.push("/")
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only absolute start-4 top-4 z-50 rounded-md bg-card px-3 py-2 text-sm text-foreground focus:not-sr-only focus:outline-none focus:ring-2 focus:ring-primary"
        >
          {fa.app.skipToContent}
        </a>

        <header
          className={cn(
            "sticky top-0 z-40 border-b border-primary/15 bg-card/95 shadow-sm shadow-primary/5 backdrop-blur lg:hidden",
            isAppScreen && "hidden"
          )}
        >
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
            <Link className="text-xl font-bold brand-gradient-text" href="/">
              {fa.app.name}
            </Link>

            <nav className="hidden items-center gap-1 lg:flex">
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
              {isEmployer ? (
                <Button asChild className="ms-1" size="sm">
                  <Link href="/employer/jobs/new">
                    <Plus aria-hidden="true" className="size-4" />
                    {fa.nav.postJob}
                  </Link>
                </Button>
              ) : null}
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

            <button
              aria-controls="mobile-nav"
              aria-expanded={isMobileMenuOpen}
              aria-label={fa.app.toggleMenu}
              className="inline-flex size-10 items-center justify-center rounded-lg border border-primary/20 bg-card text-primary shadow-sm transition-colors hover:bg-highlight lg:hidden"
              onClick={() => setIsMobileMenuOpen((current) => !current)}
              type="button"
            >
              {isMobileMenuOpen ? (
                <X aria-hidden="true" className="size-5" />
              ) : (
                <Menu aria-hidden="true" className="size-5" />
              )}
            </button>
          </div>

          {isMobileMenuOpen ? (
            <nav
              className="border-t border-primary/10 bg-card px-4 py-4 lg:hidden"
              id="mobile-nav"
            >
              <div className="mx-auto flex w-full max-w-6xl flex-col gap-1">
                {publicNav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-lg px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-highlight hover:text-primary"
                    onClick={closeMobileMenu}
                  >
                    {item.label}
                  </Link>
                ))}
                {isEmployer ? (
                  <Link
                    className="rounded-lg bg-primary px-3 py-3 text-sm font-medium text-primary-foreground"
                    href="/employer/jobs/new"
                    onClick={closeMobileMenu}
                  >
                    {fa.nav.postJob}
                  </Link>
                ) : null}
                {isAuthenticated ? (
                  <button
                    className="rounded-lg px-3 py-3 text-start text-sm font-medium text-muted-foreground transition-colors hover:bg-highlight hover:text-primary"
                    onClick={() => void handleLogout()}
                    type="button"
                  >
                    {fa.nav.signOut}
                  </button>
                ) : null}
              </div>
            </nav>
          ) : null}
        </header>

        <DesktopHeader
          onLogout={() => void handleLogout()}
          pathname={pathname}
          role={isEmployer ? "employer" : isSeeker || pathname.startsWith("/preview/") ? "seeker" : "guest"}
        />

        <main
          id="main-content"
          className={cn(
            "flex w-full flex-1 flex-col",
            isAppScreen
              ? "app-screen bg-grouped"
              : "mx-auto max-w-[90rem] px-4 py-6 sm:px-6 sm:py-8 lg:pt-28",
            showTabBar && !isAppScreen && "max-lg:pb-28"
          )}
        >
          {children}
        </main>

        {isAppScreen ? null : <SiteFooter />}
        {showTabBar ? <SeekerTabBar /> : null}
      </div>
  )
}
