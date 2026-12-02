import { redirect } from "next/navigation";

export default function AbsencesPage() {
  redirect("/time/me?tab=requests&type=absence");
}
