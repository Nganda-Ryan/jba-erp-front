import { redirect } from "next/navigation";

import { requireRouteAccess } from "@/lib/rbac/require-route-access";

export default async function AdminRolesPage() {
  await requireRouteAccess("adminRoles");
  redirect("/admin/access?tab=roles");
}