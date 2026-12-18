"use client"

import { Briefcase, Building2, MapPinned, UsersRound } from "lucide-react"
import Link from "next/link"

import { cn } from "@/lib/utils"

const TABS = [
  { href: "/preview/start?as=employer", label: "نیروها", icon: MapPinned },
  { href: "/employer/jobs", label: "آگهی‌های من", icon: Briefcase },
  { href: "/employer/applicants", label: "متقاضی‌ها", icon: UsersRound },
  { href: "/employer/company", label: "شرکت", icon: Building2 },
]

/**
 * The employer's tab bar on the map page: same floating glass bar as the seeker one, so switching role
 * changes what the tabs hold, not how they look. The first tab (this map of people nearby) is active.
 */
export function EmployerTabBar() {
  return (
    <nav
      aria-label="ناوبری کارفرما"
      className="fixed inset-x-4 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 mx-auto max-w-[420px] lg:hidden"
    >
      <ul className="relative flex items-center rounded-[34px] border border-white/70 bg-white/80 px-2 py-[7px] shadow-ios-float backdrop-blur-2xl backdrop-saturate-150">
        <span aria-hidden="true" className="absolute inset-y-[7px] start-2 w-[calc((100%-16px)/4)] rounded-[27px] bg-[#eeeff2]" />
        {TABS.map((tab, index) => {
          const active = index === 0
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
                href={tab.href}
              >
                <Icon aria-hidden="true" className={cn("size-6", active && "scale-105")} strokeWidth={active ? 2.1 : 1.8} />
                {tab.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
