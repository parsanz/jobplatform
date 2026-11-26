"use client"

import { cn } from "@/lib/utils"

type RangeSliderProps = {
  min: number
  max: number
  step?: number
  value: [number, number]
  onChange: (value: [number, number]) => void
  /** Optional marker on the track, e.g. market median. */
  marker?: { value: number; label: string }
  minLabel: string
  maxLabel: string
  labels: [string, string]
}

/**
 * Two-thumb range slider built on native range inputs (keyboard + screen reader friendly).
 * In RTL the low end sits on the right, as in the Figma salary sheet.
 */
export function RangeSlider({ min, max, step = 1, value, onChange, marker, minLabel, maxLabel, labels }: RangeSliderProps) {
  const [low, high] = value
  const toPercent = (input: number) => ((input - min) / (max - min)) * 100

  return (
    <div className="ios-range relative h-[72px] w-full px-[19px]">
      <div className="relative h-full">
        <div className="absolute inset-x-0 top-5 h-1.5 rounded-full bg-hairline" />
        <div
          className="absolute top-5 h-1.5 rounded-full bg-ios-blue transition-[inset] duration-75"
          style={{ insetInlineStart: `${toPercent(low)}%`, insetInlineEnd: `${100 - toPercent(high)}%` }}
        />
        {marker ? (
          <div
            className="absolute top-10 flex flex-col items-center gap-0.5 ltr:-translate-x-1/2 rtl:translate-x-1/2"
            style={{ insetInlineStart: `${toPercent(marker.value)}%` }}
          >
            <span className="h-[7px] w-0.5 rounded-[1px] bg-ios-green" />
            <span className="text-[10px] font-medium whitespace-nowrap text-[#248a3d]">{marker.label}</span>
          </div>
        ) : null}
        <span className="absolute -start-[19px] top-[49px] text-[11px] font-normal text-label-quaternary">{minLabel}</span>
        <span className="absolute -end-[19px] top-[49px] text-[11px] font-normal text-label-quaternary">{maxLabel}</span>

        {[0, 1].map((index) => (
          <input
            aria-label={labels[index]}
            aria-valuetext={labels[index]}
            className={cn("ios-range-input absolute -inset-x-[19px] top-[11px] h-6", index === 0 ? "z-20" : "z-10")}
            key={index}
            max={max}
            min={min}
            onChange={(event) => {
              const next = Number(event.target.value)
              onChange(index === 0 ? [Math.min(next, high - step), high] : [low, Math.max(next, low + step)])
            }}
            step={step}
            style={{ width: "calc(100% + 38px)" }}
            type="range"
            value={value[index]}
          />
        ))}
      </div>
    </div>
  )
}
