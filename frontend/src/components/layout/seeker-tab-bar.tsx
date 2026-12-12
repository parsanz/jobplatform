"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Briefcase, FileText, House, UserRound } from "lucide-react"

import { cn } from "@/lib/utils"

type Tab = {
  href: string
  previewHref?: string
  label: string
  icon: typeof House
  match: (path: string) => boolean
}

const tabs: Tab[] = [
  {
    href: "/seeker",
    previewHref: "/",
    label: "خانه",
    icon: House,
    match: (path) => path === "/" || path === "/seeker" || path.startsWith("/preview/home"),
  },
  {
    href: "/jobs",
    previewHref: "/preview/jobs",
    label: "آگهی‌ها",
    icon: Briefcase,
    match: (path) => path.startsWith("/jobs") || path.startsWith("/preview/jobs"),
  },
  {
    href: "/seeker/applications",
    previewHref: "/preview/applications",
    label: "درخواست‌ها",
    icon: FileText,
    match: (path) => path.startsWith("/seeker/applications") || path.startsWith("/preview/applications"),
  },
  {
    href: "/seeker/profile",
    previewHref: "/preview/profile",
    label: "پروفایل",
    icon: UserRound,
    match: (path) => path.startsWith("/seeker/profile") || path.startsWith("/preview/profile"),
  },
]

/** Floating iOS 26 style tab bar for job seekers on phones; the active pill glides between tabs. */
export function SeekerTabBar() {
  const pathname = usePathname()
  // The root currently shows the design home with sample data, so its tabs stay inside the design screens too.
  const inPreview = pathname === "/" || pathname.startsWith("/preview/")
  const activeIndex = tabs.findIndex((tab) => tab.match(pathname))

  return (
    <nav
      aria-label="ناوبری اصلی"
      className="fixed inset-x-4 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 mx-auto max-w-[420px] lg:hidden"
    >
      <ul className="relative flex items-center rounded-[34px] border border-white/70 bg-white/80 px-2 py-[7px] shadow-ios-float backdrop-blur-2xl backdrop-saturate-150">
        {activeIndex >= 0 ? (
          <span
            aria-hidden="true"
            className="absolute inset-y-[7px] rounded-[27px] bg-[#eeeff2] transition-[inset-inline-start] duration-500 ease-ios-spring"
            style={{
              width: "calc((100% - 16px) / 4)",
              insetInlineStart: `calc(8px + ${activeIndex} * (100% - 16px) / 4)`,
            }}
          />
        ) : null}
        {tabs.map((tab, index) => {
          const active = index === activeIndex
          const Icon = tab.icon
          return (
            <li className="relative z-10 flex-1" key={tab.href}>
              <Link
                aria-current={active ? "page" : undefined}
                className={cn(
                  "ios-press flex h-[54px] w-full flex-col items-center justify-center gap-[3px] rounded-[27px] text-[11px] outline-none",
                  "transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ios-blue/40",
                  active ? "font-medium text-label" : "font-normal text-[#5a5e64] hover:text-label"
                )}
                href={inPreview && tab.previewHref ? tab.previewHref : tab.href}
              >
                <Icon
                  aria-hidden="true"
                  className={cn("size-6 transition-transform duration-500 ease-ios-spring", active && "scale-105")}
                  fill={active && tab.icon === UserRound ? "currentColor" : "none"}
                  strokeWidth={active ? 2.1 : 1.8}
                />
                {tab.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
