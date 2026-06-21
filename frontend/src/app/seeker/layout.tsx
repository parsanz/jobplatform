import { RequireAuth } from "@/components/auth/require-auth"

export default function SeekerLayout({ children }: { children: React.ReactNode }) {
  return <RequireAuth allowedRole="job_seeker">{children}</RequireAuth>
}
