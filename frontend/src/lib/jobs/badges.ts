const RECENT_DAYS = 3
const URGENT_DAYS = 1

export function isRecentlyPublished(publishedAt: string | null): boolean {
  if (!publishedAt) {
    return false
  }

  const published = new Date(publishedAt)
  const now = new Date()
  const diffMs = now.getTime() - published.getTime()
  const diffDays = diffMs / (1000 * 60 * 60 * 24)

  return diffDays >= 0 && diffDays <= RECENT_DAYS
}

export function isUrgentPublished(publishedAt: string | null): boolean {
  if (!publishedAt) {
    return false
  }

  const published = new Date(publishedAt)
  const now = new Date()
  const diffMs = now.getTime() - published.getTime()
  const diffDays = diffMs / (1000 * 60 * 60 * 24)

  return diffDays >= 0 && diffDays <= URGENT_DAYS
}
