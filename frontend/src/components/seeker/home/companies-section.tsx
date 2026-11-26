"use client"

/* eslint-disable @next/next/no-img-element -- static design asset */

import { useMemo, useState } from "react"
import Link from "next/link"
import { Check, ChevronLeft, MapPin, Plus } from "lucide-react"

import { faNumber } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import type { HomeCompany } from "./types"

const ALL = "همه"

/** Featured companies with industry filter chips and follow buttons. */
/** `canFollow` is off in the live app until following is stored on the server. */
export function CompaniesSection({
  companies,
  header,
  canFollow = false,
}: {
  companies: HomeCompany[]
  header: React.ReactNode
  canFollow?: boolean
}) {
  const industries = useMemo(() => {
    const set = new Set(companies.map((company) => company.industry).filter(Boolean) as string[])
    return set.size > 1 ? [ALL, ...set] : []
  }, [companies])
  const [industry, setIndustry] = useState(ALL)
  const [following, setFollowing] = useState<Set<string>>(new Set())

  const visible = industry === ALL ? companies : companies.filter((company) => company.industry === industry)

  const toggleFollow = (company: HomeCompany) => {
    setFollowing((current) => {
      const next = new Set(current)
      if (next.has(company.id)) {
        next.delete(company.id)
      } else {
        next.add(company.id)
        showToast(`${company.name} رو دنبال می‌کنی`, "success", {
          description: "آگهی‌های تازه‌اش رو اول به تو نشون می‌دیم",
        })
      }
      return next
    })
  }

  return (
    <section aria-label="شرکت‌های برتر" className="flex flex-col gap-3.5">
      {header}

      {industries.length ? (
        <div
          aria-label="دسته‌بندی شرکت‌ها"
          className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0 [&::-webkit-scrollbar]:hidden"
          role="tablist"
        >
          {industries.map((item) => {
            const on = item === industry
            const count = item === ALL ? companies.length : companies.filter((company) => company.industry === item).length
            return (
              <button
                aria-selected={on}
                className={cn(
                  "ios-press flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] outline-none transition-[background-color,color,box-shadow] duration-300 ease-ios focus-visible:ring-2 focus-visible:ring-ios-blue/40",
                  on
                    ? "bg-label font-medium text-white shadow-[0_6px_14px_rgb(0_0_0/0.16)]"
                    : "bg-white font-normal text-label-secondary shadow-[0_1px_1.5px_rgb(0_0_0/0.04)] hover:text-label"
                )}
                key={item}
                onClick={() => setIndustry(item)}
                role="tab"
                type="button"
              >
                {item}
                <span className={cn("text-[11px] tabular-nums", on ? "text-white/60" : "text-label-faint")}>{faNumber(count)}</span>
              </button>
            )
          })}
        </div>
      ) : null}

      <div className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pt-1 pb-3 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
        {visible.map((company, index) => {
          const followed = following.has(company.id)
          return (
            <article
              className="relative flex w-[220px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl bg-white shadow-ios-card transition-[transform,box-shadow] duration-500 ease-ios animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-both hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgb(0_0_0/0.07)] has-[a:active]:scale-[0.985] lg:w-auto"
              key={`${industry}-${company.id}`}
              style={{ animationDelay: `${index * 55}ms`, animationDuration: "500ms" }}
            >
              {/* soft brand-tinted header with a light sheen */}
              <div
                aria-hidden="true"
                className="relative h-[72px]"
                style={{
                  backgroundImage: `radial-gradient(120% 140% at 100% 0%, ${company.accent}55 0%, ${company.accent}1f 55%, transparent 100%), linear-gradient(180deg, ${company.accent}14, transparent)`,
                }}
              >
                <div className="absolute inset-0 bg-[url('/figma/profile/hero-pattern.svg')] bg-[length:300px_284px] opacity-50" />
              </div>
              <div className="-mt-8 flex flex-1 flex-col gap-3 px-4 pb-4">
                <span
                  className="relative inline-flex size-14 items-center justify-center rounded-[18px] border-[3px] border-white text-[20px] font-semibold text-white shadow-[0_6px_14px_rgb(0_0_0/0.1)]"
                  style={{ backgroundImage: `linear-gradient(135deg, ${company.accent}, ${company.accent}cc)` }}
                >
                  {company.name.trim().charAt(0)}
                </span>
                <div className="flex flex-col gap-1">
                  <Link
                    className="flex items-center gap-1 truncate text-[15px] font-semibold text-label outline-none after:absolute after:inset-0 after:rounded-3xl"
                    href={company.href}
                  >
                    <span className="truncate">{company.name}</span>
                    {company.verified ? <img alt="تأییدشده" className="size-3.5 shrink-0" src="/figma/home/verified.svg" /> : null}
                  </Link>
                  <p className="flex items-center gap-1 truncate text-[12px] font-normal text-label-quaternary">
                    {company.industry ? <span className="truncate">{company.industry}</span> : null}
                    {company.industry && company.city ? <span aria-hidden="true">·</span> : null}
                    {company.city ? (
                      <span className="inline-flex items-center gap-0.5">
                        <MapPin aria-hidden="true" className="size-3" strokeWidth={1.8} />
                        {company.city}
                      </span>
                    ) : null}
                  </p>
                  {company.tagline ? (
                    <p className="line-clamp-2 text-[12px] leading-5 font-normal text-label-tertiary">{company.tagline}</p>
                  ) : null}
                </div>
                <div className="mt-auto flex items-center justify-between gap-2">
                  <span className="rounded-full bg-tint-blue px-2.5 py-1 text-[11px] font-medium text-ios-blue-deep">
                    {faNumber(company.openJobs)} آگهی باز
                  </span>
                  {canFollow ? (
                  <button
                    aria-pressed={followed}
                    className={cn(
                      "ios-press relative z-10 inline-flex h-8 items-center gap-1 rounded-full px-3 text-[12px] font-medium outline-none transition-[background-color,color] duration-300 focus-visible:ring-2 focus-visible:ring-ios-blue/40",
                      followed ? "bg-grouped text-label-secondary" : "bg-label text-white hover:bg-[#2c2c2e]"
                    )}
                    onClick={() => toggleFollow(company)}
                    type="button"
                  >
                    {followed ? (
                      <Check aria-hidden="true" className="size-3.5 animate-in zoom-in-50" strokeWidth={2.6} />
                    ) : (
                      <Plus aria-hidden="true" className="size-3.5" strokeWidth={2.4} />
                    )}
                    {followed ? "دنبال می‌کنی" : "دنبال کردن"}
                  </button>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 text-[12px] font-medium text-ios-blue">
                      آگهی‌ها
                      <ChevronLeft aria-hidden="true" className="size-3.5" strokeWidth={2.2} />
                    </span>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
