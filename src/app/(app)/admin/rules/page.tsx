import { redirect } from "next/navigation";

/** Ancienne entrée menu « Règles » : redirige vers Configuration. */
export default function AdminRulesPage() {
  redirect("/admin/configuration");
}