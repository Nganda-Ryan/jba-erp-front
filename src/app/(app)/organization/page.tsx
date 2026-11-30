import { redirect } from "next/navigation";

export default async function OrganizationPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; departmentId?: string }>;
}) {
  const params = await searchParams;
  if (params.tab === "departments") {
    const query = new URLSearchParams();
    if (params.departmentId) query.set("departmentId", params.departmentId);
    const suffix = query.toString();
    redirect(suffix ? `/admin/departments?${suffix}` : "/admin/departments");
  }
  redirect("/people?view=chart");
}
