import { redirect } from "next/navigation";

export default function LeavePage() {
  redirect("/time/me?tab=requests&type=leave");
}
