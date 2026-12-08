"use client"

import { useEffect, useState } from "react"

import { faDigits } from "@/lib/format/fa"

type ProgressRingProps = {
  value: number
  size?: number
  strokeWidth?: number
  label?: string
  /** Stroke colour of the filled arc (CSS colour). */
  color?: string
}

/** Circular progress that fills in smoothly on mount and whenever the value changes. */
export function ProgressRing({ value, size = 56, strokeWidth = 5.5, label, color = "var(--ios-blue)" }: ProgressRingProps) {
  const [shown, setShown] = useState(0)
  const clamped = Math.min(100, Math.max(0, value))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius

  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(clamped))
    return () => cancelAnimationFrame(frame)
  }, [clamped])

  return (
    <div
      aria-label={label}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={clamped}
      className="relative shrink-0"
      role="progressbar"
      style={{ width: size, height: size }}
    >
      <svg className="-rotate-90" height={size} viewBox={`0 0 ${size} ${size}`} width={size}>
        <circle cx={size / 2} cy={size / 2} fill="none" r={radius} stroke="#e5e5ea" strokeWidth={strokeWidth} />
        <circle
          className="transition-[stroke-dashoffset] duration-[1100ms] ease-ios"
          cx={size / 2}
          cy={size / 2}
          fill="none"
          r={radius}
          stroke={color}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - shown / 100)}
          strokeLinecap="round"
          strokeWidth={strokeWidth}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[14px] font-bold text-label">
        {faDigits(Math.round(clamped))}٪
      </span>
    </div>
  )
}
