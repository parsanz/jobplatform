"use client"

import { ChevronDown } from "lucide-react"
import { useState } from "react"

import { cn } from "@/lib/utils"

type FaqItem = {
  question: string
  answer: string
}

type FaqAccordionProps = {
  items: readonly FaqItem[]
  variant?: "default" | "dark"
}

export function FaqAccordion({ items, variant = "default" }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const isDark = variant === "dark"

  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const isOpen = openIndex === index

        return (
          <article
            className={cn(
              "overflow-hidden rounded-xl border",
              isDark
                ? "border-slate-700 bg-slate-800/60"
                : "surface-card border-primary/10"
            )}
            key={item.question}
          >
            <button
              aria-expanded={isOpen}
              className={cn(
                "flex w-full items-center gap-4 px-5 py-4 text-start transition-colors",
                isDark ? "hover:bg-slate-800" : "hover:bg-muted/40"
              )}
              onClick={() => setOpenIndex(isOpen ? null : index)}
              type="button"
            >
              {isDark ? (
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {(index + 1).toLocaleString("fa-IR")}
                </span>
              ) : null}
              <span
                className={cn(
                  "flex-1 text-sm font-semibold md:text-base",
                  isDark ? "text-white" : "text-foreground"
                )}
              >
                {item.question}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "size-5 shrink-0 transition-transform",
                  isDark ? "text-slate-300" : "text-primary",
                  isOpen ? "rotate-180" : ""
                )}
              />
            </button>
            {isOpen ? (
              <div
                className={cn(
                  "border-t px-5 py-4",
                  isDark ? "border-slate-700" : "border-primary/10"
                )}
              >
                <p
                  className={cn(
                    "text-sm leading-7",
                    isDark ? "text-slate-300" : "text-muted-foreground"
                  )}
                >
                  {item.answer}
                </p>
              </div>
            ) : null}
          </article>
        )
      })}
    </div>
  )
}
