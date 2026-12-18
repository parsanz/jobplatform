"use client"
/* eslint-disable @next/next/no-img-element -- static brand wordmark exported from Figma */

import Link from "next/link"
import { ChevronDown, Search, UserRound } from "lucide-react"
import { DropdownMenu } from "radix-ui"
import { useEffect, useState } from "react"

import { cn } from "@/lib/utils"

type NavLink = { href: string; label: string; match?: (path: string) => boolean }
type NavMenu = { label: string; items: { href: string; label: string; detail: string }[] }
type NavItem = NavLink | NavMenu

type Role = "guest" | "seeker" | "employer"

const startsWith = (...prefixes: string[]) => (path: string) => prefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))

const NAV: Record<Role, NavItem[]> = {
  guest: [
    { href: "/jobs", label: "آگهی‌های شغلی", match: startsWith("/jobs", "/preview/jobs", "/preview/job") },
    {
      label: "کارفرماها",
      items: [
        { href: "/register/employer", label: "ثبت‌نام کارفرما", detail: "صفحه‌ی شرکتت رو بساز و آگهی بذار" },
        { href: "/how-it-works", label: "استخدام با جابینو", detail: "از ثبت آگهی تا پیدا کردن آدم درست" },
        { href: "/login", label: "ورود کارفرما", detail: "مدیریت آگهی‌ها و متقاضی‌ها" },
      ],
    },
    { href: "/how-it-works", label: "چطور کار می‌کنه", match: startsWith("/how-it-works") },
    { href: "/about", label: "درباره‌ی ما", match: startsWith("/about") },
  ],
  seeker: [
    { href: "/seeker", label: "خانه", match: (path) => path === "/seeker" || path === "/" || path === "/preview/home" },
    { href: "/jobs", label: "آگهی‌ها", match: startsWith("/jobs", "/preview/jobs", "/preview/job", "/preview/company") },
    { href: "/seeker/applications", label: "درخواست‌ها", match: startsWith("/seeker/applications", "/preview/applications", "/preview/application", "/preview/picks") },
    { href: "/seeker/profile", label: "پروفایل", match: startsWith("/seeker/profile", "/preview/profile") },
  ],
  employer: [
    { href: "/employer", label: "داشبورد", match: (path) => path === "/employer" },
    { href: "/employer/jobs", label: "آگهی‌ها", match: startsWith("/employer/jobs") },
    { href: "/employer/applicants", label: "متقاضی‌ها", match: startsWith("/employer/applicants") },
    { href: "/employer/company", label: "شرکت", match: startsWith("/employer/company") },
  ],
}

const linkBase =
  "inline-flex h-10 items-center gap-1 rounded-full px-4 text-[14px] font-medium outline-none transition-[color,background-color] duration-200 focus-visible:ring-4 focus-visible:ring-ios-blue/25"
const linkIdle = "text-label-secondary hover:bg-[rgb(120_120_128/0.08)] hover:text-label"
const linkActive = "bg-[rgb(120_120_128/0.12)] text-label"

const roundButton =
  "ios-press inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[rgb(120_120_128/0.1)] text-label outline-none transition-colors hover:bg-[rgb(120_120_128/0.16)] focus-visible:ring-4 focus-visible:ring-ios-blue/25 [&_svg]:size-[19px]"

const ctaButton =
  "ios-press inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-ios-blue px-5 text-[14px] font-semibold text-white outline-none transition-colors hover:bg-[#0a84ff] focus-visible:ring-4 focus-visible:ring-ios-blue/30"

const menuPanel =
  "ios-glass z-50 min-w-[260px] rounded-[22px] bg-white/85 p-1.5 shadow-[0_18px_40px_rgb(0_0_0/0.12),0_1px_2px_rgb(0_0_0/0.06)] outline-none data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-95 duration-200"

const menuItem =
  "flex cursor-pointer select-none flex-col gap-0.5 rounded-[16px] px-3.5 py-2.5 text-right outline-none transition-colors data-[highlighted]:bg-[rgb(120_120_128/0.1)]"

function NavDropdown({ menu }: { menu: NavMenu }) {
  return (
    <DropdownMenu.Root dir="rtl" modal={false}>
      <DropdownMenu.Trigger className={cn(linkBase, linkIdle, "group data-[state=open]:bg-[rgb(120_120_128/0.08)] data-[state=open]:text-label")}>
        {menu.label}
        <ChevronDown
          aria-hidden="true"
          className="size-3.5 opacity-60 transition-transform duration-300 ease-ios group-data-[state=open]:rotate-180"
          strokeWidth={2.2}
        />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="center" className={menuPanel} sideOffset={14}>
          {menu.items.map((item) => (
            <DropdownMenu.Item asChild key={item.href + item.label}>
              <Link className={menuItem} href={item.href}>
                <span className="text-[14px] font-semibold text-label">{item.label}</span>
                <span className="text-[12px] text-label-quaternary">{item.detail}</span>
              </Link>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

function AccountMenu({ role, onLogout }: { role: Exclude<Role, "guest">; onLogout: () => void }) {
  const links =
    role === "seeker"
      ? [
          { href: "/seeker/profile", label: "پروفایل من" },
          { href: "/seeker/saved", label: "آگهی‌های ذخیره‌شده" },
        ]
      : [
          { href: "/employer/company", label: "صفحه‌ی شرکت" },
          { href: "/employer/jobs", label: "آگهی‌های من" },
        ]
  return (
    <DropdownMenu.Root dir="rtl" modal={false}>
      <DropdownMenu.Trigger aria-label="حساب کاربری" className={cn(roundButton, "data-[state=open]:bg-[rgb(120_120_128/0.16)]")}>
        <UserRound aria-hidden="true" strokeWidth={1.8} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" className={cn(menuPanel, "min-w-[200px]")} sideOffset={14}>
          {links.map((item) => (
            <DropdownMenu.Item asChild key={item.href}>
              <Link className={cn(menuItem, "text-[14px] font-medium text-label")} href={item.href}>
                {item.label}
              </Link>
            </DropdownMenu.Item>
          ))}
          <DropdownMenu.Separator className="mx-3.5 my-1 h-px bg-[rgb(60_60_67/0.12)]" />
          <DropdownMenu.Item className={cn(menuItem, "text-[14px] font-medium text-ios-red")} onSelect={onLogout}>
            خروج از حساب
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

/**
 * Floating glass header for desktop: brand on the start side, navigation centred, actions on the end side.
 * Phones keep their own app-style headers and the tab bar.
 */
export function DesktopHeader({ pathname, role, onLogout }: { pathname: string; role: Role; onLogout: () => void }) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8)
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 hidden px-6 pt-4 lg:block">
      <div
        className={cn(
          "ios-glass pointer-events-auto mx-auto grid h-16 max-w-[1120px] grid-cols-[1fr_auto_1fr] items-center rounded-full bg-white/70 ps-6 pe-2.5",
          "transition-[box-shadow,background-color] duration-500 ease-ios",
          scrolled
            ? "bg-white/80 shadow-[0_12px_32px_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.05)]"
            : "shadow-[0_6px_20px_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.03)]"
        )}
      >
        <Link aria-label="کارجور، صفحه‌ی اصلی" className="justify-self-start rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-ios-blue/25" href="/">
          <img alt="" className="h-8 w-auto" height={32} src="/brand/karjoor-logo.png" width={80} />
        </Link>

        <nav aria-label="ناوبری اصلی" className="flex items-center gap-0.5">
          {NAV[role].map((item) =>
            "items" in item ? (
              <NavDropdown key={item.label} menu={item} />
            ) : (
              <Link
                aria-current={item.match?.(pathname) ? "page" : undefined}
                className={cn(linkBase, item.match?.(pathname) ? linkActive : linkIdle)}
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          {role !== "employer" ? (
            <Link aria-label="جستجوی آگهی" className={roundButton} href="/jobs" title="جستجوی آگهی">
              <Search aria-hidden="true" strokeWidth={1.9} />
            </Link>
          ) : null}
          {role === "guest" ? (
            <Link className={ctaButton} href="/login">
              ورود یا ثبت‌نام
            </Link>
          ) : (
            <AccountMenu onLogout={onLogout} role={role} />
          )}
          {role === "employer" ? (
            <Link className={ctaButton} href="/employer/jobs/new">
              ثبت آگهی
            </Link>
          ) : null}
        </div>
      </div>
    </header>
  )
}
