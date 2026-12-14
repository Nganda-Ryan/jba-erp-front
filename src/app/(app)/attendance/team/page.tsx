import { redirect } from "next/navigation";

export default function AttendanceTeamPage() {
  redirect("/time/team?tab=presence");
}
