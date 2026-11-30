import { redirect } from "next/navigation";

export default function TimesheetsPage() {
  redirect("/time/me?tab=timesheets");
}
