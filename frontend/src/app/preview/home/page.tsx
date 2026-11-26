import { notFound } from "next/navigation"

import { HomePreview } from "@/components/seeker/home/home-preview"

export const metadata = {
  title: "پیش‌نمایش طراحی خانه",
  robots: { index: false },
}

/** Design preview of the seeker home with sample data (dev, or builds with ENABLE_DESIGN_PREVIEW=true). */
export default function HomePreviewPage() {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_DESIGN_PREVIEW !== "true") {
    notFound()
  }
  return <HomePreview />
}
