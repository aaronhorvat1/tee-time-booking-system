import { auth } from "@/lib/auth"
import AdminAuthWrapper from "@/components/admin-auth-wrapper"

export default async function Admin() {
  const session = await auth()
  return <AdminAuthWrapper hasSession={!!session?.user} />
}

