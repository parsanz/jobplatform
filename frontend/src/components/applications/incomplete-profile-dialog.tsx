"use client"

import { AlertDialog } from "radix-ui"
import Link from "next/link"

import { ProfileCompletenessChecklist } from "@/components/applications/profile-completeness-checklist"
import { Button } from "@/components/ui/button"
import type { ProfileCompletenessIssue } from "@/lib/applications/helpers"
import { fa } from "@/lib/i18n/fa"
import { cn } from "@/lib/utils"

type IncompleteProfileDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  issues: ProfileCompletenessIssue[]
}

export function IncompleteProfileDialog({
  open,
  onOpenChange,
  issues,
}: IncompleteProfileDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <AlertDialog.Content
          className={cn(
            "fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-background p-6 shadow-xl"
          )}
        >
          <AlertDialog.Title className="text-lg font-semibold text-foreground">
            {fa.apply.checklist.dialogTitle}
          </AlertDialog.Title>
          <AlertDialog.Description asChild>
            <div className="mt-4 space-y-4">
              <p className="text-sm text-muted-foreground">{fa.apply.checklist.description}</p>
              <ProfileCompletenessChecklist issues={issues} />
            </div>
          </AlertDialog.Description>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <AlertDialog.Cancel asChild>
              <Button type="button" variant="outline">
                {fa.apply.checklistClose}
              </Button>
            </AlertDialog.Cancel>
            <Button asChild type="button">
              <Link href="/seeker/profile">{fa.apply.checklistGoToProfile}</Link>
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
