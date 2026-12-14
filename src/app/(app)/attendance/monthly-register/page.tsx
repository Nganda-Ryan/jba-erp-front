import { redirect } from "next/navigation";

export default function AttendanceMonthlyRegisterPage() {
  redirect("/time/team?tab=presence");
}
