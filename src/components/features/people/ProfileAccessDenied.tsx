"use client";

import { t } from "@/i18n/t";

export function ProfileAccessDenied() {
  return (
    <div
      role="alert"
      className="rounded-xl border border-border bg-card p-6"
    >
      <h2 className="text-lg font-semibold">{t("people.profile.forbiddenTitle")}</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("errors.screen.forbidden")}
      </p>
    </div>
  );
}