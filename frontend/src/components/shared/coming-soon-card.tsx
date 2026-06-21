import Link from "next/link"
import { Construction } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type ComingSoonCardProps = {
  title: string
  description: string
  primaryAction?: { href: string; label: string }
  secondaryAction?: { href: string; label: string }
}

export function ComingSoonCard({
  title,
  description,
  primaryAction,
  secondaryAction,
}: ComingSoonCardProps) {
  return (
    <Card className="mx-auto w-full max-w-md overflow-hidden border-t-4 border-t-accent">
      <CardHeader className="items-center text-center">
        <span className="mb-2 flex size-14 items-center justify-center rounded-full bg-highlight">
          <Construction className="size-7 text-primary" aria-hidden="true" />
        </span>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {primaryAction ? (
          <Button asChild className="w-full" size="lg">
            <Link href={primaryAction.href}>{primaryAction.label}</Link>
          </Button>
        ) : null}
        {secondaryAction ? (
          <Button asChild className="w-full" size="lg" variant="outline">
            <Link href={secondaryAction.href}>{secondaryAction.label}</Link>
          </Button>
        ) : null}
      </CardContent>
    </Card>
  )
}
