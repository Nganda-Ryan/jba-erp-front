import { redirect } from "next/navigation";

export default function TimesheetsClientValidationPage() {
  redirect("/time/team?tab=timesheets");
}
