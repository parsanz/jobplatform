import { RequireAuth } from "@/components/auth/require-auth"

export default function EmployerLayout({ children }: { children: React.ReactNode }) {
  return <RequireAuth allowedRole="employer">{children}</RequireAuth>
}
