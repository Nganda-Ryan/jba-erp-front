import { redirect } from "next/navigation";

export default function TimesheetsReviewPage() {
  redirect("/time/team?tab=timesheets");
}
