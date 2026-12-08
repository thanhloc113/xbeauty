import AdminLogin from "@/components/AdminLogin";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { getAdminForSession } from "@/lib/auth/admin-session-auth.mjs";

export default async function Page() {
  const sessionToken = (await cookies()).get("admin_session")?.value;
  if (sessionToken && (await getAdminForSession(sql, sessionToken))) {
    redirect("/admin/dashboard");
  }

  return <AdminLogin />;
}