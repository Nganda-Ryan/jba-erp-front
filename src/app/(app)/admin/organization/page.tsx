import { redirect } from "next/navigation";

export const instant = false;

export default function AdminOrganizationPage() {
  redirect("/organization?tab=departments");
}
