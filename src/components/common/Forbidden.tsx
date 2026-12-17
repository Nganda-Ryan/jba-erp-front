import Link from "next/link";

import { Button } from "@/components/ui/button";
import { t } from "@/i18n/t";

export function Forbidden({
  title = "Accès refusé",
  description = "Votre poste n’a pas accès à cet espace. Le menu n’affiche que les modules de vos casquettes.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div
      role="alert"
      className="mx-auto max-w-lg rounded-xl border border-border bg-card p-6"
    >
      <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      <Button asChild className="mt-4 min-h-11">
        <Link href="/routine">{t("errors.routine.fallbackHome")}</Link>
      </Button>
    </div>
  );
}
