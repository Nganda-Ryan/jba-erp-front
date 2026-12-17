"use client";

import { Button } from "@/components/ui/button";
import { t } from "@/i18n/t";
import type { MeResponseDto } from "@/types/dto/users/users.dto";

const SKIP_TELEGRAM_KEY = "me.integration.skipTelegram";

export function isTelegramOnboardingSkipped(): boolean {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(SKIP_TELEGRAM_KEY) === "1";
}

export function markTelegramOnboardingSkipped() {
  sessionStorage.setItem(SKIP_TELEGRAM_KEY, "1");
}

export function OnboardingChecklist({
  me,
  onCoupleTelegram,
}: {
  me: MeResponseDto;
  onCoupleTelegram: () => void;
}) {
  if (Boolean(me.telegramLinkedAt)) {
    return null;
  }

  return (
    <section className="space-y-3 border-t border-border pt-4">
      <h3 className="text-sm font-semibold">{t("me.onboarding.title")}</h3>
      <p className="text-sm text-muted-foreground">
        {t("me.onboarding.telegramTodo")}
      </p>
      <Button type="button" size="sm" onClick={onCoupleTelegram}>
        {t("me.onboarding.coupleNow")}
      </Button>
    </section>
  );
}