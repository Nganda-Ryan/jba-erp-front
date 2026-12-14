import { redirect } from "next/navigation";

export default function RemoteWorkPage() {
  redirect("/time/me?tab=requests");
}
