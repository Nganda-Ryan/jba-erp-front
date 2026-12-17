import Link from "next/link";

import { t } from "@/i18n/t";

export const instant = false;

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3">
      <h1 className="text-xl font-semibold">Page introuvable</h1>
      <Link className="text-primary underline" href="/routine">
        {t("errors.routine.fallbackHome")}
      </Link>
    </div>
  );
}
