import { PageHero } from "@/components/layout/page-hero"

type AuthPageProps = {
  badge: string
  title: string
  description: string
  children: React.ReactNode
}

export function AuthPage({ badge, title, description, children }: AuthPageProps) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 py-4">
      <PageHero badge={badge} description={description} title={title} />
      {children}
    </div>
  )
}
