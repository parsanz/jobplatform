"use client"

import { useMemo } from "react"
import QRCode from "qrcode"

type StyledQrCodeProps = {
  value: string
  size?: number
  className?: string
}

const FINDER = 7

function isFinderModule(row: number, col: number, count: number) {
  const inTop = row < FINDER
  const inLeft = col < FINDER
  const inRight = col >= count - FINDER
  const inBottom = row >= count - FINDER
  return (inTop && inLeft) || (inTop && inRight) || (inBottom && inLeft)
}

/**
 * Scannable QR code drawn in the Figma style: round dots, rounded dark finder frames with
 * blue centres, and the brand mark in the middle (high error correction keeps it readable).
 */
export function StyledQrCode({ value, size = 150, className }: StyledQrCodeProps) {
  const matrix = useMemo(() => {
    const qr = QRCode.create(value, { errorCorrectionLevel: "H" })
    return { count: qr.modules.size, data: qr.modules.data }
  }, [value])

  const { count, data } = matrix
  const logoModules = Math.ceil(count * 0.22) | 1
  const logoStart = Math.floor((count - logoModules) / 2)
  const isLogoArea = (row: number, col: number) =>
    row >= logoStart && row < logoStart + logoModules && col >= logoStart && col < logoStart + logoModules

  const dots: React.ReactNode[] = []
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (!data[row * count + col] || isFinderModule(row, col, count) || isLogoArea(row, col)) continue
      dots.push(<circle cx={col + 0.5} cy={row + 0.5} key={`${row}-${col}`} r={0.4} />)
    }
  }

  const finders = [
    [0, 0],
    [0, count - FINDER],
    [count - FINDER, 0],
  ].map(([row, col]) => (
    <g key={`${row}-${col}`}>
      <rect fill="none" height={6} rx={1.9} stroke="#1c1c1e" strokeWidth={1} width={6} x={col + 0.5} y={row + 0.5} />
      <rect fill="var(--ios-blue)" height={3} rx={0.9} width={3} x={col + 2} y={row + 2} />
    </g>
  ))

  const center = count / 2
  return (
    <svg
      aria-label="کد QR لینک پروفایل"
      className={className}
      height={size}
      role="img"
      viewBox={`0 0 ${count} ${count}`}
      width={size}
    >
      <g fill="#1c1c1e">{dots}</g>
      {finders}
      <rect fill="#f97316" height={0.9} rx={0.45} width={2.6} x={center - 1.1} y={center - 1.1} />
      <rect fill="#f97316" height={0.9} rx={0.45} width={2.6} x={center - 1.5} y={center + 0.2} />
    </svg>
  )
}
