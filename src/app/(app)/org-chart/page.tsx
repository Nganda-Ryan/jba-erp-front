import { redirect } from "next/navigation";

export default function OrgChartPage() {
  redirect("/people?view=chart");
}
