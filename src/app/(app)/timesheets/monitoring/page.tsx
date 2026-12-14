import { redirect } from "next/navigation";

export default function TimesheetsMonitoringPage() {
  redirect("/time/team?tab=timesheets");
}
