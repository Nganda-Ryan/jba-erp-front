import { redirect } from "next/navigation";

export default function AttendancePage() {
  redirect("/time/me?tab=presence");
}
