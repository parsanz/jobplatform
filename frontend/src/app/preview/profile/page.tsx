import { notFound } from "next/navigation"

import { ProfilePreview } from "@/components/seeker/profile/profile-preview"

export const metadata = {
  title: "پیش‌نمایش طراحی پروفایل",
  robots: { index: false },
}

/**
 * Design preview of the seeker profile with sample data. Works without the backend. Available in
 * development, or in a production build made with ENABLE_DESIGN_PREVIEW=true (for sharing demos).
 */
export default function ProfilePreviewPage() {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_DESIGN_PREVIEW !== "true") {
    notFound()
  }
  return <ProfilePreview />
}
