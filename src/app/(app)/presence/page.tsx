import { redirect } from "next/navigation";

export default function PresencePage() {
  redirect("/time/me?tab=presence");
}
